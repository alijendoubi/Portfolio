// Optional sound, made with Web Audio. Off until switched on. Nothing is downloaded.
const listeners = new Set<() => void>();
let on: boolean | undefined;
let audio: AudioContext | undefined;
let noise: AudioBuffer | undefined;

export function readSound() {
  if (on === undefined) {
    try {
      on = localStorage.getItem('sound') === 'on';
    } catch {
      on = false;
    }
  }
  return on;
}
export const serverSound = () => false;
export function subscribeSound(cb: () => void) {
  listeners.add(cb);
  return () => void listeners.delete(cb);
}
export function setSound(value: boolean) {
  on = value;
  try {
    localStorage.setItem('sound', value ? 'on' : 'off');
  } catch {} // Private mode: the choice lasts until the page is closed.
  listeners.forEach((l) => l());
  if (value) knock('tile');
  else void audio?.suspend();
}

const KINDS = { clay: { tone: 210, ring: 0.09, hiss: 900 }, tile: { tone: 1450, ring: 0.05, hiss: 4200 }, heavy: { tone: 82, ring: 0.2, hiss: 300 } };

/** One short knock: a tone that drops, and a burst of noise for the glaze. */
export function knock(kind: keyof typeof KINDS, pitch = 1) {
  // Browsers only allow sound after the visitor has clicked or typed something.
  if (!readSound() || !navigator.userActivation?.hasBeenActive) return;
  audio ??= new AudioContext();
  void audio.resume();
  if (!noise) {
    noise = audio.createBuffer(1, audio.sampleRate * 0.1, audio.sampleRate);
    noise.getChannelData(0).forEach((_, i, data) => (data[i] = Math.random() * 2 - 1));
  }
  const { tone, ring, hiss } = KINDS[kind];
  const now = audio.currentTime;
  const part = (source: AudioScheduledSourceNode, through: AudioNode, loud: number, length: number) => {
    const gain = audio!.createGain();
    gain.gain.setValueAtTime(loud, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
    source.connect(through).connect(gain).connect(audio!.destination);
    source.start(now);
    source.stop(now + length);
  };
  const osc = new OscillatorNode(audio, { type: 'triangle', frequency: tone * pitch });
  osc.frequency.exponentialRampToValueAtTime(tone * pitch * 0.6, now + ring);
  part(osc, new BiquadFilterNode(audio, { type: 'lowpass', frequency: 5000 }), 0.16, ring);
  part(new AudioBufferSourceNode(audio, { buffer: noise }), new BiquadFilterNode(audio, { type: 'bandpass', frequency: hiss * pitch, Q: 1.2 }), 0.1, ring * 0.4);
}
