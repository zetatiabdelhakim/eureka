// sound.js: every sound is made here with Web Audio. If audio isn't available, nothing happens.
let context, output, enabled = true;

export const enableSound = on => { enabled = on; };

// Browsers only allow sound after a first touch or key.
export function wakeSound() {
  try {
    if (!context) {
      context = new AudioContext();
      output = context.createGain();
      output.gain.value = 0.5;
      output.connect(context.destination);
    }
    if (context.state === "suspended") context.resume();
  } catch { enabled = false; }
}

const ready = () => enabled && context?.state === "running";

// One note that starts quickly, slides from one pitch to another and fades out.
function tone({ from, to = from, length, volume = 0.3, type = "sine", delay = 0 }) {
  if (!ready()) return;
  const start = context.currentTime + delay, end = start + length;
  const oscillator = context.createOscillator(), gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from, start);
  oscillator.frequency.exponentialRampToValueAtTime(to, end);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);
  oscillator.connect(gain).connect(output);
  oscillator.start(start);
  oscillator.stop(end);
}

// Filtered noise: air, wood or friction.
function noise({ pitch, length, volume = 0.3, sharpness = 1, delay = 0 }) {
  if (!ready()) return;
  const start = context.currentTime + delay;
  const buffer = context.createBuffer(1, context.sampleRate * length, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * (1 - i / samples.length) ** 2;
  const source = context.createBufferSource(), filter = context.createBiquadFilter(), gain = context.createGain();
  source.buffer = buffer;
  filter.type = "bandpass";
  filter.frequency.value = pitch;
  filter.Q.value = sharpness;
  gain.gain.value = volume;
  source.connect(filter).connect(gain).connect(output);
  source.start(start);
}

const TEAM_NOTES = [110, 130.8, 164.8, 196];
const PROOF_NOTES = [392, 493.9, 587.3];

export const sound = {
  gulp() {
    tone({ from: 320, to: 85, length: 0.17, volume: 0.45 });
    tone({ from: 120, to: 210, length: 0.09, volume: 0.25, delay: 0.16 });
  },
  tok() {
    tone({ from: 880, to: 520, length: 0.07, volume: 0.35, type: "triangle" });
    noise({ pitch: 1700, length: 0.04, volume: 0.5, sharpness: 3 });
  },
  team(index) {
    tone({ from: TEAM_NOTES[index], length: 1.1, volume: 0.5 });
    tone({ from: TEAM_NOTES[index] * 2, length: 0.7, volume: 0.16, type: "triangle" });
  },
  proof(step) {
    tone({ from: PROOF_NOTES[step], length: 0.8, volume: 0.28 });
    tone({ from: PROOF_NOTES[step] * 2, length: 0.4, volume: 0.08 });
  },
  lid() {
    noise({ pitch: 260, length: 0.5, volume: 0.35, sharpness: 0.8 });
    tone({ from: 95, to: 46, length: 0.5, volume: 0.6, delay: 0.05 });
    tone({ from: 1175, length: 1.4, volume: 0.05, delay: 0.3 });
    tone({ from: 1760, length: 1.6, volume: 0.03, delay: 0.38 });
  },
  sigh() { noise({ pitch: 520, length: 1, volume: 0.35, sharpness: 0.7 }); },
  tick() { noise({ pitch: 3200, length: 0.025, volume: 0.3, sharpness: 5 }); },
};
