/**
 * 100% Procedural Web Audio API Sound Engine (with full iOS Safari & WeChat silent-mode unlock!):
 * - Crystalline celesta / music box synthesizer playing 3 Christmas melodies
 * - Cozy fireplace crackle white noise
 * - Delicate micro-SFX for winding brass key, shaking globe, and Easter egg clicks
 */

const NOTE_FREQ = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, 'F#4': 369.99, G4: 392.0, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, 'F#5': 739.99, G5: 783.99, A5: 880.0, B5: 987.77,
  C6: 1046.5, D6: 1174.66, E6: 1318.51, G6: 1567.98
};

export const TRACKS = [
  {
    id: 'silent_night',
    name: '平安夜',
    tempo: 102,
    // [melodyNote, bassNote, beats]
    notes: [
      ['G5', 'C4', 1.5], ['A5', null, 0.5], ['G5', null, 1.0],
      ['E5', 'G4', 3.0],
      ['G5', 'C4', 1.5], ['A5', null, 0.5], ['G5', null, 1.0],
      ['E5', 'G4', 3.0],
      ['D6', 'G4', 2.0], ['D6', null, 1.0],
      ['B5', 'D4', 3.0],
      ['C6', 'C4', 2.0], ['C6', null, 1.0],
      ['G5', 'E4', 3.0],
      ['A5', 'F4', 2.0], ['A5', null, 1.0],
      ['C6', 'C4', 1.5], ['B5', null, 0.5], ['A5', null, 1.0],
      ['G5', 'C4', 1.5], ['A5', null, 0.5], ['G5', null, 1.0],
      ['E5', 'G4', 3.0],
      ['D6', 'G4', 2.0], ['D6', null, 1.0],
      ['F5', 'D4', 1.5], ['D5', null, 0.5], ['B4', null, 1.0],
      ['C5', 'C4', 3.0],
      ['E5', 'G4', 3.0],
      ['C5', 'C4', 1.5], ['G4', null, 0.5], ['E4', null, 1.0],
      ['G4', 'G4', 1.5], ['F4', null, 0.5], ['D4', null, 1.0],
      ['C4', 'C4', 3.5]
    ]
  },
  {
    id: 'merry_christmas',
    name: '祝你圣诞快乐',
    tempo: 132,
    notes: [
      ['D5', null, 1.0],
      ['G5', 'G4', 1.0], ['G5', null, 0.5], ['A5', null, 0.5], ['G5', null, 0.5], ['F#5', null, 0.5],
      ['E5', 'C4', 1.0], ['E5', null, 1.0], ['E5', null, 1.0],
      ['A5', 'D4', 1.0], ['A5', null, 0.5], ['B5', null, 0.5], ['A5', null, 0.5], ['G5', null, 0.5],
      ['F#5', 'D4', 1.0], ['D5', null, 1.0], ['D5', null, 1.0],
      ['B5', 'G4', 1.0], ['B5', null, 0.5], ['C6', null, 0.5], ['B5', null, 0.5], ['A5', null, 0.5],
      ['G5', 'E4', 1.0], ['E5', null, 1.0], ['D5', null, 0.5], ['D5', null, 0.5],
      ['E5', 'C4', 1.0], ['A5', 'D4', 1.0], ['F#5', 'D4', 1.0],
      ['G5', 'G4', 2.5], ['D5', null, 0.5],
      ['G5', 'G4', 1.0], ['G5', null, 1.0], ['G5', null, 1.0],
      ['F#5', 'D4', 2.0], ['F#5', null, 1.0],
      ['G5', 'E4', 1.0], ['F#5', null, 1.0], ['E5', null, 1.0],
      ['D5', 'D4', 2.0], ['A5', null, 1.0],
      ['B5', 'G4', 1.0], ['A5', null, 1.0], ['G5', null, 1.0],
      ['D6', 'D4', 1.0], ['D5', null, 1.0], ['D5', null, 0.5], ['D5', null, 0.5],
      ['E5', 'C4', 1.0], ['A5', 'D4', 1.0], ['F#5', 'D4', 1.0],
      ['G5', 'G4', 3.0]
    ]
  },
  {
    id: 'jingle_bells',
    name: '铃儿响叮当',
    tempo: 152,
    notes: [
      ['E5', 'C4', 1.0], ['E5', null, 1.0], ['E5', 'G4', 2.0],
      ['E5', 'C4', 1.0], ['E5', null, 1.0], ['E5', 'G4', 2.0],
      ['E5', 'C4', 1.0], ['G5', null, 1.0], ['C5', 'G4', 1.5], ['D5', null, 0.5],
      ['E5', 'C4', 4.0],
      ['F5', 'F4', 1.0], ['F5', null, 1.0], ['F5', 'C4', 1.5], ['F5', null, 0.5],
      ['F5', 'C4', 1.0], ['E5', null, 1.0], ['E5', 'G4', 1.0], ['E5', null, 0.5], ['E5', null, 0.5],
      ['E5', 'D4', 1.0], ['D5', null, 1.0], ['D5', 'G4', 1.0], ['E5', null, 1.0],
      ['D5', 'G4', 2.0], ['G5', 'G4', 2.0],
      ['E5', 'C4', 1.0], ['E5', null, 1.0], ['E5', 'G4', 2.0],
      ['E5', 'C4', 1.0], ['E5', null, 1.0], ['E5', 'G4', 2.0],
      ['E5', 'C4', 1.0], ['G5', null, 1.0], ['C5', 'G4', 1.5], ['D5', null, 0.5],
      ['E5', 'C4', 4.0],
      ['F5', 'F4', 1.0], ['F5', null, 1.0], ['F5', 'C4', 1.5], ['F5', null, 0.5],
      ['F5', 'C4', 1.0], ['E5', null, 1.0], ['E5', 'G4', 1.0], ['E5', null, 0.5], ['E5', null, 0.5],
      ['G5', 'G4', 1.0], ['G5', null, 1.0], ['F5', 'D4', 1.0], ['D5', null, 1.0],
      ['C5', 'C4', 4.0]
    ]
  }
];

/**
 * Generates a tiny valid 0.5s silent PCM WAV data URI to flip iOS AVAudioSession
 * from "ambient" (silenced by hardware mute switch) to "playback" (audible even in silent mode).
 */
function createSilentWavDataUri() {
  const sampleRate = 8000;
  const numSamples = 4000; // 0.5 second of silence
  const buffer = new ArrayBuffer(44 + numSamples);
  const view = new DataView(buffer);
  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true);  // PCM format
  view.setUint16(22, 1, true);  // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate, true); // byteRate (8-bit mono)
  view.setUint16(32, 1, true);  // blockAlign
  view.setUint16(34, 8, true);  // 8 bits per sample
  writeStr(36, 'data');
  view.setUint32(40, numSamples, true);
  // 8-bit unsigned PCM silence is 0x80 (128)
  for (let i = 0; i < numSamples; i++) {
    view.setUint8(44 + i, 128);
  }
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return `data:audio/wav;base64,${btoa(binary)}`;
}

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.delayNode = null;
    this.delayFeedback = null;

    this.isPlayingMusic = false;
    this.trackIndex = 0;
    this.noteCursor = 0;
    this.timerId = null;

    this.isFireOn = false;
    this.fireNodes = null;
    this.crackleTimer = null;

    // iOS playback session unlocker (<audio> silent loop)
    this.iosKeepAliveAudio = null;
    this.unlocked = false;

    this.setupIOSUnlockListeners();
  }

  /**
   * Switches iOS Safari / WKWebView / WeChat into Playback audio session so Web Audio
   * plays reliably even when the physical side silent switch is enabled!
   */
  setupIOSUnlockListeners() {
    if (typeof window === 'undefined') return;

    // iOS 17+ official AudioSession API
    try {
      if (navigator.audioSession) {
        navigator.audioSession.type = 'playback';
      }
    } catch {
      // Ignore if unsupported
    }

    const onGesture = () => {
      this.unlock();
    };

    window.addEventListener('touchstart', onGesture, { passive: true, capture: true });
    window.addEventListener('touchend', onGesture, { passive: true, capture: true });
    window.addEventListener('pointerdown', onGesture, { passive: true, capture: true });
    window.addEventListener('click', onGesture, { passive: true, capture: true });
    document.addEventListener('WeixinJSBridgeReady', onGesture);

    // Pause silent keepalive when page is hidden; resume gracefully on return
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (this.iosKeepAliveAudio && !this.iosKeepAliveAudio.paused) {
          this.iosKeepAliveAudio.pause();
        }
      } else if (this.isPlayingMusic || this.isFireOn) {
        this.unlock();
      }
    });
  }

  ensureIOSPlaybackChannel() {
    try {
      if (navigator.audioSession && navigator.audioSession.type !== 'playback') {
        navigator.audioSession.type = 'playback';
      }
    } catch {
      // Ignore
    }

    if (!this.iosKeepAliveAudio) {
      const audio = document.createElement('audio');
      audio.setAttribute('playsinline', '');
      audio.setAttribute('webkit-playsinline', '');
      audio.setAttribute('x-webkit-airplay', 'deny');
      audio.preload = 'auto';
      audio.loop = true;
      audio.muted = false;
      audio.volume = 1.0;
      audio.style.display = 'none';
      audio.src = createSilentWavDataUri();
      if (document.body) document.body.appendChild(audio);
      this.iosKeepAliveAudio = audio;
    }

    if (this.iosKeepAliveAudio.paused) {
      const p = this.iosKeepAliveAudio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
    }
  }

  syncIOSKeepAlive() {
    if (!this.iosKeepAliveAudio) return;
    if (this.isPlayingMusic || this.isFireOn) {
      this.ensureIOSPlaybackChannel();
    } else if (!this.iosKeepAliveAudio.paused) {
      this.iosKeepAliveAudio.pause();
    }
  }

  /**
   * Synchronously unlocks Web Audio + iOS Playback channel inside a user gesture
   */
  unlock() {
    this.ensureIOSPlaybackChannel();
    this.ensureContext();

    if (this.ctx && !this.unlocked) {
      try {
        // 1-sample silent buffer kick required by older iOS Safari / WKWebView
        const buf = this.ctx.createBuffer(1, 1, 22050);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.connect(this.ctx.destination);
        src.start(0);
        this.unlocked = true;
      } catch {
        // Retry on next gesture
      }
    }
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      // Gentle dynamics compressor prevents clipping on phone speakers while keeping tones rich
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -10;
      compressor.knee.value = 12;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.15;
      compressor.connect(this.ctx.destination);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.92;
      this.masterGain.connect(compressor);

      // Gentle dreamy echo tail to evoke an antique music box in a quiet room
      this.delayNode = this.ctx.createDelay(1.0);
      this.delayNode.delayTime.value = 0.34;
      this.delayFeedback = this.ctx.createGain();
      this.delayFeedback.gain.value = 0.28;
      const delayFilter = this.ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 2400;

      this.delayNode.connect(delayFilter);
      delayFilter.connect(this.delayFeedback);
      this.delayFeedback.connect(this.delayNode);
      delayFilter.connect(this.masterGain);
    }

    // Handle BOTH 'suspended' AND iOS-specific 'interrupted' states!
    if (this.ctx.state !== 'running') {
      const p = this.ctx.resume();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
      return p;
    }
    return Promise.resolve();
  }

  /**
   * Executes callback once AudioContext is actively running (prevents dropped first notes on iOS)
   */
  whenReady(fn) {
    this.ensureIOSPlaybackChannel();
    const resumePromise = this.ensureContext();
    if (this.ctx && this.ctx.state === 'running') {
      fn();
    } else if (resumePromise && typeof resumePromise.then === 'function') {
      resumePromise.then(() => {
        if (this.ctx && this.ctx.state === 'running') fn();
      }).catch(() => {});
    }
  }

  /**
   * Plays a single crystalline celesta / music-box tine pluck
   */
  playTine(freq, volume = 0.18, duration = 2.1, timeOffset = 0) {
    if (!this.ctx || !freq) return;
    const now = this.ctx.currentTime + timeOffset;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    overtone.type = 'sine';

    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);
    overtone.frequency.setValueAtTime(freq * 4.02, now); // metallic music-box tine shimmer

    const g1 = this.ctx.createGain();
    const g2 = this.ctx.createGain();
    const g3 = this.ctx.createGain();

    // Crisp metallic pluck attack + silky exponential decay
    g1.gain.setValueAtTime(0.0001, now);
    g1.gain.linearRampToValueAtTime(volume, now + 0.008);
    g1.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    g2.gain.setValueAtTime(0.0001, now);
    g2.gain.linearRampToValueAtTime(volume * 0.24, now + 0.006);
    g2.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.45);

    g3.gain.setValueAtTime(0.0001, now);
    g3.gain.linearRampToValueAtTime(volume * 0.09, now + 0.004);
    g3.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

    osc1.connect(g1);
    osc2.connect(g2);
    overtone.connect(g3);

    g1.connect(this.masterGain);
    g2.connect(this.masterGain);
    g3.connect(this.masterGain);
    g1.connect(this.delayNode);

    osc1.start(now);
    osc2.start(now);
    overtone.start(now);

    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration * 0.5 + 0.05);
    overtone.stop(now + 0.22);
  }

  startMusic() {
    this.unlock();
    if (this.isPlayingMusic) return;
    this.isPlayingMusic = true;
    this.syncIOSKeepAlive();
    this.whenReady(() => {
      if (this.isPlayingMusic && !this.timerId) {
        this.scheduleNextNote();
      }
    });
  }

  stopMusic() {
    this.isPlayingMusic = false;
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    this.syncIOSKeepAlive();
  }

  toggleMusic() {
    if (this.isPlayingMusic) {
      this.stopMusic();
    } else {
      this.startMusic();
    }
    return this.isPlayingMusic;
  }

  nextTrack() {
    this.trackIndex = (this.trackIndex + 1) % TRACKS.length;
    this.noteCursor = 0;
    if (this.isPlayingMusic) {
      clearTimeout(this.timerId);
      this.timerId = null;
      this.whenReady(() => {
        if (this.isPlayingMusic) this.scheduleNextNote();
      });
    }
    return TRACKS[this.trackIndex];
  }

  getCurrentTrack() {
    return TRACKS[this.trackIndex];
  }

  scheduleNextNote() {
    if (!this.isPlayingMusic) return;
    const track = TRACKS[this.trackIndex];
    const [melody, bass, beats] = track.notes[this.noteCursor];

    if (melody && NOTE_FREQ[melody]) {
      this.playTine(NOTE_FREQ[melody], 0.2, 2.2);
    }
    if (bass && NOTE_FREQ[bass]) {
      this.playTine(NOTE_FREQ[bass], 0.11, 2.4);
    }

    this.noteCursor = (this.noteCursor + 1) % track.notes.length;
    const beatMs = (60 / track.tempo) * 1000 * beats;
    this.timerId = setTimeout(() => this.scheduleNextNote(), beatMs);
  }

  /**
   * Toggle cozy fireplace warm hearth rumble + gentle crackling white noise
   */
  toggleFireplace() {
    this.unlock();
    if (this.isFireOn) {
      this.stopFireplace();
    } else {
      this.startFireplace();
    }
    return this.isFireOn;
  }

  startFireplace() {
    if (this.isFireOn) return;
    this.isFireOn = true;
    this.syncIOSKeepAlive();

    this.whenReady(() => {
      if (!this.isFireOn || this.fireNodes) return;

      const bufferSize = this.ctx.sampleRate * 3;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        // Soft brown noise for warm muffled chimney / hearth rumble
        data[i] = (lastOut + 0.025 * white) / 1.025;
        lastOut = data[i];
        data[i] *= 2.8;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;

      const lowpass = this.ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 380;

      const fireGain = this.ctx.createGain();
      fireGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
      fireGain.gain.linearRampToValueAtTime(0.24, this.ctx.currentTime + 0.8);

      noise.connect(lowpass);
      lowpass.connect(fireGain);
      fireGain.connect(this.masterGain);
      noise.start();

      this.fireNodes = { noise, fireGain };

      // Randomized delicate ember crackle pops
      const triggerCrackle = () => {
        if (!this.isFireOn || !this.ctx) return;
        const now = this.ctx.currentTime;
        const clickLen = Math.floor(this.ctx.sampleRate * 0.018);
        const clickBuf = this.ctx.createBuffer(1, clickLen, this.ctx.sampleRate);
        const out = clickBuf.getChannelData(0);
        for (let i = 0; i < clickLen; i++) {
          out[i] = (Math.random() * 2 - 1) * Math.exp(-i / (clickLen * 0.25));
        }

        const src = this.ctx.createBufferSource();
        src.buffer = clickBuf;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1800 + Math.random() * 2600;
        bp.Q.value = 2.2;

        const g = this.ctx.createGain();
        g.gain.value = 0.032 + Math.random() * 0.05;

        src.connect(bp);
        bp.connect(g);
        g.connect(this.masterGain);
        src.start(now);

        this.crackleTimer = setTimeout(triggerCrackle, 140 + Math.random() * 680);
      };
      triggerCrackle();
    });
  }

  stopFireplace() {
    this.isFireOn = false;
    if (this.crackleTimer) {
      clearTimeout(this.crackleTimer);
      this.crackleTimer = null;
    }
    if (this.fireNodes && this.ctx) {
      const { noise, fireGain } = this.fireNodes;
      fireGain.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.35);
      setTimeout(() => {
        try {
          noise.stop();
        } catch {
          // already stopped
        }
      }, 420);
      this.fireNodes = null;
    }
    this.syncIOSKeepAlive();
  }

  /**
   * Micro-SFX: Mechanical brass key winding clicks
   */
  playWindUp() {
    this.whenReady(() => {
      for (let i = 0; i < 4; i++) {
        const now = this.ctx.currentTime + i * 0.085;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(920 + i * 65, now);
        osc.frequency.exponentialRampToValueAtTime(280, now + 0.035);
        g.gain.setValueAtTime(0.1, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.045);
      }
    });
  }

  /**
   * Micro-SFX: Shimmering crystal bell cascade when shaking the snow globe
   */
  playShakeChime() {
    this.whenReady(() => {
      const sparkleNotes = [NOTE_FREQ.G5, NOTE_FREQ.B5, NOTE_FREQ.D6, NOTE_FREQ.E6, NOTE_FREQ.G6];
      sparkleNotes.forEach((f, idx) => {
        this.playTine(f, 0.09, 1.35, idx * 0.055 + Math.random() * 0.02);
      });
    });
  }

  /**
   * Micro-SFX: Delicate chime tailored to each clickable Easter egg
   */
  playEggChime(type) {
    this.whenReady(() => {
      if (type === 'figurine') {
        [NOTE_FREQ.E5, NOTE_FREQ.G5, NOTE_FREQ.B5, NOTE_FREQ.E6].forEach((f, i) => {
          this.playTine(f, 0.13, 1.8, i * 0.07);
        });
      } else if (type === 'gifts') {
        [NOTE_FREQ.C5, NOTE_FREQ.E5, NOTE_FREQ.G5, NOTE_FREQ.C6].forEach((f, i) => {
          this.playTine(f, 0.12, 1.6, i * 0.055);
        });
      } else if (type === 'tree') {
        this.playTine(NOTE_FREQ.G5, 0.13, 1.4, 0);
        this.playTine(NOTE_FREQ.D6, 0.11, 1.5, 0.06);
      } else if (type === 'cabin') {
        this.playTine(NOTE_FREQ.C5, 0.12, 1.5, 0);
        this.playTine(NOTE_FREQ.G5, 0.11, 1.5, 0.08);
      } else if (type === 'snowman') {
        this.playTine(NOTE_FREQ.A5, 0.12, 1.2, 0);
        this.playTine(NOTE_FREQ.C6, 0.11, 1.2, 0.07);
      } else if (type === 'reindeer') {
        this.playTine(NOTE_FREQ.D6, 0.11, 1.2, 0);
        this.playTine(NOTE_FREQ.G6, 0.1, 1.4, 0.065);
        this.playTine(NOTE_FREQ.E6, 0.095, 1.3, 0.13);
      }
    });
  }
}
