import { MOODS } from '../scene/moods.js';

export const DEFAULT_PLAQUE = 'Merry Christmas 2026';

export function readShareState() {
  const params = new URLSearchParams(window.location.search);
  const plaque = (params.get('plaque') || '').trim().slice(0, 28) || DEFAULT_PLAQUE;
  const wish = (params.get('wish') || '').trim().slice(0, 120);
  const rawMood = (params.get('mood') || 'warm').trim();
  const mood = MOODS[rawMood] ? rawMood : 'warm';
  return { plaque, wish, mood };
}

export function buildShareUrl({ plaque, wish, mood }) {
  const url = new URL(window.location.href);
  url.search = '';

  const cleanPlaque = (plaque || '').trim();
  const cleanWish = (wish || '').trim();

  if (cleanPlaque && cleanPlaque !== DEFAULT_PLAQUE) {
    url.searchParams.set('plaque', cleanPlaque);
  }
  if (cleanWish) {
    url.searchParams.set('wish', cleanWish);
  }
  if (mood && mood !== 'warm') {
    url.searchParams.set('mood', mood);
  }

  return url.toString();
}
