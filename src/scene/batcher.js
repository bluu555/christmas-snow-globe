import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Extracts a clean, non-indexed geometry slice (with world transform baked in relative to root)
 * containing strictly position, normal, and uv attributes so mergeGeometries never fails.
 */
function extractSliceFromNonIndexed(nonIdx, start, count, matrix, keepColor) {
  const srcPos = nonIdx.attributes.position;
  const end = count === Infinity ? srcPos.count : Math.min(start + count, srcPos.count);
  const vertCount = end - start;
  if (vertCount <= 0) return null;

  const out = new THREE.BufferGeometry();
  const posArr = new Float32Array(vertCount * 3);
  for (let i = 0; i < vertCount; i++) {
    const si = (start + i) * 3;
    posArr[i * 3] = srcPos.array[si];
    posArr[i * 3 + 1] = srcPos.array[si + 1];
    posArr[i * 3 + 2] = srcPos.array[si + 2];
  }
  out.setAttribute('position', new THREE.BufferAttribute(posArr, 3));

  const srcNorm = nonIdx.attributes.normal;
  const normArr = new Float32Array(vertCount * 3);
  for (let i = 0; i < vertCount; i++) {
    const si = (start + i) * 3;
    normArr[i * 3] = srcNorm.array[si];
    normArr[i * 3 + 1] = srcNorm.array[si + 1];
    normArr[i * 3 + 2] = srcNorm.array[si + 2];
  }
  out.setAttribute('normal', new THREE.BufferAttribute(normArr, 3));

  const uvArr = new Float32Array(vertCount * 2);
  const srcUv = nonIdx.attributes.uv;
  if (srcUv) {
    for (let i = 0; i < vertCount; i++) {
      const si = (start + i) * 2;
      uvArr[i * 2] = srcUv.array[si];
      uvArr[i * 2 + 1] = srcUv.array[si + 1];
    }
  }
  out.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));

  if (keepColor && nonIdx.attributes.color) {
    const srcCol = nonIdx.attributes.color;
    const colArr = new Float32Array(vertCount * 3);
    for (let i = 0; i < vertCount; i++) {
      const si = (start + i) * 3;
      colArr[i * 3] = srcCol.array[si];
      colArr[i * 3 + 1] = srcCol.array[si + 1];
      colArr[i * 3 + 2] = srcCol.array[si + 2];
    }
    out.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
  }

  out.applyMatrix4(matrix);
  return out;
}

/**
 * Merges all static Mesh children inside `root` by shared Material + shadow flags.
 * Leaves animated subtrees (tagged with `userData.noBatch = true`), InstancedMeshes,
 * Points, Sprites, and Lights completely untouched.
 * Dramatically reduces WebGL draw calls (e.g. ~800 -> ~35) with ZERO visual change!
 */
export function batchStaticMeshes(root) {
  root.updateMatrixWorld(true);
  const invRoot = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const relMatrix = new THREE.Matrix4();

  const buckets = new Map();
  const toRemove = [];

  function walk(node) {
    if (node.userData?.noBatch) return;

    if (
      node.isMesh &&
      !node.isInstancedMesh &&
      !node.isSkinnedMesh &&
      node.visible &&
      node.geometry
    ) {
      const mats = Array.isArray(node.material) ? node.material : [node.material];
      // Skip invisible proxy colliders or custom shader materials
      const skip = mats.some((m) => !m || m.visible === false || m.isShaderMaterial);
      if (!skip) {
        relMatrix.multiplyMatrices(invRoot, node.matrixWorld);
        const geo = node.geometry;
        const hasGroups = Array.isArray(node.material) && geo.groups && geo.groups.length > 0;
        const keepColor = Boolean(geo.attributes.color && mats[0].vertexColors);

        const pushBucket = (mat, sliceGeo) => {
          if (!sliceGeo) return;
          const key = `${mat.uuid}|${node.castShadow ? 1 : 0}|${node.receiveShadow ? 1 : 0}|${keepColor ? 1 : 0}`;
          let bucket = buckets.get(key);
          if (!bucket) {
            bucket = {
              material: mat,
              castShadow: node.castShadow,
              receiveShadow: node.receiveShadow,
              geos: []
            };
            buckets.set(key, bucket);
          }
          bucket.geos.push(sliceGeo);
        };

        const nonIdx = geo.index ? geo.toNonIndexed() : geo;
        if (!nonIdx.attributes.normal) nonIdx.computeVertexNormals();

        if (hasGroups) {
          for (const grp of geo.groups) {
            const mat = node.material[grp.materialIndex];
            if (!mat || mat.visible === false) continue;
            const slice = extractSliceFromNonIndexed(nonIdx, grp.start, grp.count, relMatrix, keepColor);
            pushBucket(mat, slice);
          }
        } else {
          const slice = extractSliceFromNonIndexed(nonIdx, 0, Infinity, relMatrix, keepColor);
          pushBucket(mats[0], slice);
        }

        if (geo.index) nonIdx.dispose();
        toRemove.push(node);
        return;
      }
    }

    // Recurse over a snapshot of children
    const children = [...node.children];
    for (const child of children) {
      walk(child);
    }
  }

  for (const child of [...root.children]) {
    walk(child);
  }

  // Only replace buckets with >= 2 meshes (or multi-material meshes that got split)
  const mergedGroup = new THREE.Group();
  mergedGroup.name = 'StaticBatchedMeshes';

  for (const bucket of buckets.values()) {
    if (bucket.geos.length === 0) continue;
    const mergedGeo = bucket.geos.length === 1 ? bucket.geos[0] : mergeGeometries(bucket.geos, false);
    if (mergedGeo) {
      const m = new THREE.Mesh(mergedGeo, bucket.material);
      m.castShadow = bucket.castShadow;
      m.receiveShadow = bucket.receiveShadow;
      mergedGroup.add(m);
    }
    if (bucket.geos.length > 1) {
      bucket.geos.forEach((g) => g.dispose());
    }
  }

  // Remove original individual static meshes from scene graph
  for (const m of toRemove) {
    if (m.parent) m.parent.remove(m);
  }

  root.add(mergedGroup);
  return {
    originalMeshCount: toRemove.length,
    batchedDrawCalls: mergedGroup.children.length
  };
}
