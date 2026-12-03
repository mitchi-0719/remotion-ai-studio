import { spawnSync } from "node:child_process";
import { mkdirSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";

const rate = 44100;
const musicDir = "public/common/bgm";
const effectDir = "public/common/sfx";
const hz = (note) => 440 * 2 ** ((note - 69) / 12);
const sine = (cycles) => Math.sin(2 * Math.PI * cycles);

function noise() {
  let seed = 27419;
  let smooth = 0;
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    smooth = smooth * 0.78 + (seed / 2147483648 - 1) * 0.22;
    return smooth;
  };
}

function samples(seconds) {
  return new Float32Array(Math.round(rate * seconds));
}

function tone(track, start, length, from, to, gain, decay = 4) {
  const offset = Math.round(start * rate);
  const frames = Math.min(Math.round(length * rate), track.length - offset);
  for (let i = 0; i < frames; i++) {
    const t = i / rate;
    const phase = from * t + ((to - from) * t * t) / (2 * length);
    const envelope = Math.min(1, t / 0.012, (length - t) / 0.06);
    track[offset + i] +=
      gain *
      envelope *
      Math.exp((-decay * t) / length) *
      (sine(phase) + 0.16 * sine(2 * phase));
  }
}

function air(track, start, length, gain, rising = false) {
  const random = noise();
  const offset = Math.round(start * rate);
  const frames = Math.min(Math.round(length * rate), track.length - offset);
  for (let i = 0; i < frames; i++) {
    const position = i / frames;
    const envelope = rising
      ? Math.sin(Math.PI * position) ** 2 * position
      : Math.min(1, position * 15) * (1 - position) ** 3;
    track[offset + i] += gain * random() * envelope;
  }
}

const effects = [
  ["tap", 0.12, [[0, 0.1, 970, 620, 0.7]], [0, 0.09, 0.38]],
  ["tick", 0.1, [[0, 0.08, 1800, 1600, 0.55]], [0, 0.07, 0.24]],
  [
    "toggle",
    0.23,
    [
      [0, 0.1, 500, 660, 0.6],
      [0.08, 0.14, 790, 790, 0.55],
    ],
  ],
  [
    "confirm",
    0.42,
    [
      [0, 0.2, 523, 523, 0.65],
      [0.11, 0.29, 784, 784, 0.55],
    ],
  ],
  [
    "error",
    0.42,
    [
      [0, 0.22, 375, 300, 0.6],
      [0.13, 0.27, 300, 190, 0.52],
    ],
  ],
  [
    "alert",
    0.56,
    [
      [0, 0.22, 700, 700, 0.6],
      [0.24, 0.27, 700, 700, 0.6],
    ],
  ],
  [
    "notification",
    0.62,
    [
      [0, 0.34, 880, 880, 0.56],
      [0.12, 0.47, 1175, 1175, 0.44],
    ],
  ],
  ["rise", 0.72, [[0, 0.69, 210, 1150, 0.32, 1.3]], [0, 0.7, 0.7, true]],
  ["swipe", 0.42, [[0.05, 0.34, 495, 220, 0.22]], [0, 0.4, 0.95, true]],
  ["impact", 0.61, [[0, 0.58, 115, 40, 0.8]], [0, 0.24, 0.52]],
  [
    "reveal",
    0.94,
    [
      [0.08, 0.55, 440, 440, 0.35],
      [0.18, 0.61, 659, 659, 0.33],
      [0.29, 0.61, 880, 880, 0.4],
    ],
    [0, 0.45, 0.45, true],
  ],
  [
    "complete",
    1.03,
    [
      [0, 0.34, 523, 523, 0.44],
      [0.15, 0.4, 659, 659, 0.4],
      [0.3, 0.7, 784, 784, 0.48],
    ],
  ],
];

const tracks = [
  {
    name: "soft-focus",
    bpm: 88,
    root: 60,
    chords: [
      [0, 4, 7, 11],
      [9, 12, 16, 19],
      [5, 9, 12, 16],
      [7, 11, 14, 17],
    ],
    rhythm: [0, 1, 2, 3],
    lead: 0.15,
    bass: 0.08,
    drums: 0,
  },
  {
    name: "steady-build",
    bpm: 112,
    root: 57,
    chords: [
      [0, 3, 7, 12],
      [8, 12, 15, 20],
      [3, 7, 10, 15],
      [10, 14, 17, 22],
    ],
    rhythm: [0, 0.5, 1, 1.5, 2.5, 3.5],
    lead: 0.12,
    bass: 0.16,
    drums: 0.28,
  },
  {
    name: "bright-steps",
    bpm: 118,
    root: 62,
    chords: [
      [0, 4, 7, 12],
      [7, 11, 14, 19],
      [9, 12, 16, 21],
      [5, 9, 12, 17],
    ],
    rhythm: [0, 0.75, 1.5, 2, 2.75, 3.5],
    lead: 0.21,
    bass: 0.1,
    drums: 0.11,
  },
  {
    name: "night-grid",
    bpm: 104,
    root: 53,
    chords: [
      [0, 3, 7, 10],
      [5, 8, 12, 15],
      [8, 12, 15, 19],
      [7, 11, 14, 17],
    ],
    rhythm: [0.5, 1.5, 2.5, 3.5],
    lead: 0.1,
    bass: 0.23,
    drums: 0.19,
  },
  {
    name: "warm-notes",
    bpm: 76,
    root: 58,
    chords: [
      [0, 4, 7, 9],
      [5, 9, 12, 16],
      [2, 5, 9, 12],
      [7, 11, 14, 17],
    ],
    rhythm: [0, 1.5, 2, 3.5],
    lead: 0.16,
    bass: 0.09,
    drums: 0.05,
  },
  {
    name: "closing-light",
    bpm: 94,
    root: 64,
    chords: [
      [0, 4, 7, 12],
      [4, 7, 11, 16],
      [5, 9, 12, 16],
      [0, 4, 7, 12],
    ],
    rhythm: [0, 1, 2, 3.25],
    lead: 0.18,
    bass: 0.13,
    drums: 0.08,
  },
];

function music({ bpm, root, chords, rhythm, lead, bass, drums }) {
  const beat = 60 / bpm;
  const bars = 8;
  const track = samples(bars * 4 * beat);
  for (let bar = 0; bar < bars; bar++) {
    const notes = chords[bar % chords.length];
    const start = bar * 4 * beat;
    for (const note of notes.slice(0, 3)) {
      const pitch = hz(root + note);
      tone(track, start, 3.92 * beat, pitch, pitch, 0.045, 1.2);
    }
    for (const pulse of [0, 2]) {
      const pitch = hz(root + notes[0] - 24);
      tone(track, start + pulse * beat, 1.85 * beat, pitch, pitch, bass, 2.6);
    }
    rhythm.forEach((position, index) => {
      const pitch = hz(root + notes[(index + bar) % notes.length] + 12);
      tone(track, start + position * beat, 0.5 * beat, pitch, pitch, lead, 4.5);
    });
    if (drums > 0) {
      for (const position of [0, 2]) {
        tone(track, start + position * beat, 0.18, 95, 43, drums);
      }
      for (const position of [1, 3]) {
        air(track, start + position * beat, 0.13, drums * 0.85);
      }
    }
  }
  return track;
}

function writeMp3(output, name, track, peak, bitrate) {
  let max = 0;
  for (const sample of track) max = Math.max(max, Math.abs(sample));
  const pcm = Buffer.alloc(track.length * 2);
  for (let i = 0; i < track.length; i++) {
    const edge = Math.min(1, i / 120, (track.length - 1 - i) / 220);
    pcm.writeInt16LE(Math.round((track[i] / max) * peak * edge * 32767), i * 2);
  }
  const final = join(output, `${name}.mp3`);
  const staging = join(output, `.${name}-${process.pid}.mp3`);
  try {
    const result = spawnSync(
      "ffmpeg",
      [
        "-nostdin",
        "-loglevel",
        "error",
        "-y",
        "-f",
        "s16le",
        "-ar",
        String(rate),
        "-ac",
        "1",
        "-i",
        "pipe:0",
        "-c:a",
        "libmp3lame",
        "-b:a",
        bitrate,
        staging,
      ],
      { input: pcm, stdio: ["pipe", "inherit", "inherit"] },
    );
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error(`ffmpeg: ${name}`);
    renameSync(staging, final);
    console.log(final);
  } finally {
    rmSync(staging, { force: true });
  }
}

mkdirSync(musicDir, { recursive: true });
mkdirSync(effectDir, { recursive: true });
for (const [name, length, tones, sweep] of effects) {
  const track = samples(length);
  for (const note of tones) tone(track, ...note);
  if (sweep) air(track, ...sweep);
  writeMp3(effectDir, `sfx-${name}`, track, 0.65, "96k");
}
for (const track of tracks) {
  writeMp3(musicDir, `bgm-${track.name}`, music(track), 0.55, "112k");
}
