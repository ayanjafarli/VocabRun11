// Web Speech API & Web Audio API synthesizer utilities (zero external audio dependencies)

let sharedAudioCtx: AudioContext | null = null;
let musicIntervalId: number | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playTone(freq: number, type: OscillatorType, duration: number, volume = 0.1) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // Ignore audio context errors on restricted browsers
  }
}

export function playRunnerFeedbackSound(correct: boolean, enabled: boolean) {
  if (!enabled) return;
  if (correct) {
    playTone(523.25, 'sine', 0.12, 0.11); // C5
    window.setTimeout(() => playTone(659.25, 'sine', 0.16, 0.11), 90); // E5
    window.setTimeout(() => playTone(783.99, 'triangle', 0.24, 0.12), 180); // G5
  } else {
    playTone(220, 'sawtooth', 0.18, 0.09);
    window.setTimeout(() => playTone(165, 'sawtooth', 0.26, 0.09), 120);
  }
}

export function startAmbientRunnerBeat(enabled: boolean) {
  stopAmbientRunnerBeat();
  if (!enabled || typeof window === 'undefined') return;
  const notes = [196, 246.94, 293.66, 246.94];
  let idx = 0;
  musicIntervalId = window.setInterval(() => {
    playTone(notes[idx % notes.length], 'sine', 0.14, 0.025);
    idx += 1;
  }, 550);
}

export function stopAmbientRunnerBeat() {
  if (musicIntervalId !== null && typeof window !== 'undefined') {
    window.clearInterval(musicIntervalId);
    musicIntervalId = null;
  }
}

export function speakEnglishWord(text: string, accent: 'uk' | 'us' = 'uk') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = accent === 'uk' ? 'en-GB' : 'en-US';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis errors
  }
}
