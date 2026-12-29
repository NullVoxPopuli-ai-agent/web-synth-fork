import { DIGITS, FRAME_SECONDS } from "./voice-render.ts";

const SOUNDS = {
  a: "4Osppppsxxx____nmmoyyrrroljnppeeeZH",
  ae: "5kpllllmwxxz___skkluutplllikkkfggbK",
  ee: "3Sr______zyyyxfiinuuuqqpponjjgZZZXS",
  er: "Jrnxxxx_____yyllljq---sqqplprrjjgZM",
  oh: "Rsmnnnnswww____yxxxslnnnnlllaaZXXQJ",
  high: "Rlnijkmnpty______yywlssslmpppgYZZTN",
  n: "3mt______kgeaTRMMMSaddWQPPMNPPMMIF3",
  s: "___htxwqdZYabadffbceedghlotz_zz-yup",
  sh: "___Yowwskpz_yrpqphcYaagikpwzyurwvna",
  h: "___Wipplilr__trvulaYcdiljdfdVTTROHB",
  k: "___gjmnswvsqqrrss-_xuomnkiijlmnlifb",
  manE: "Qjsmmstttu__vqpqyyttnnmkeVVVYeecTOJ",
  manOh: "Lconntttt-__vrpmwxxssnmmfVXXZZZYMGF",
  manEye: "Mctpppvvvwy--trnr__utklljfVdgggaXUO",
  manR: "aeoq---__xwhhinttppmllSORRceecXXNNI",
  manN: "NLqxx___-unmiffirrossneebOQQSSSQLKE",
  girlOh: "Cfkooooooz_______ooaeooojkkkRRaaeeV",
  girlEh: "Irtgjkkkkmy_____vvrroppolrrnceecYZZ",
  creak: "jjjfjvzzvwwwy-_zuurhgjkjfVWUXaaaWPN",
  puff: "___AMVZbfgimmkrt-_xrlmssokhhefecYVN",
  puffEnd: "___HOakmklsyzz_-zzwpjkuvrnkigjigdaM",
  hard: "___hinpnllmquxxurqqovzz_-nmikkcaXSP",
  hardEnd: "___lpsuvtpsuu-__zuspvxx-zpnjnmecaTP",
  gasp: "___KJMRUVWXZadjot__woqrqpoolhffdYSL",
  sigh: "___Ycw_zmhgilppklmlhdffgfZYWXZZVQME",
  sighEnd: "___Ykrutuvuwy_-zzyvtpppqplmkijicYUM",
  spring: "___DILMLMPWaensxz_-vosvuqpjikjeYZbe",
  springEnd: "___MQVZYWbinsx__zywrmotsnlfdedWYYWU",
};

type Moment = [ms: number, sound: keyof typeof SOUNDS, hz: number, decibels: number];

const digitsOf = (sound: keyof typeof SOUNDS) =>
  Array.from(SOUNDS[sound], (digit) => DIGITS.indexOf(digit));

const BREATHS = 3;
const DIGIT_DECIBELS = 1.1;
const pitchOf = (hz: number) => Math.min(63, Math.round((12 * Math.log2(hz / 60)) / 0.6));

function utter(...moments: Moment[]): string {
  const [end = 0] = moments.at(-1) ?? [];
  const count = Math.round(end / 1000 / FRAME_SECONDS) + 1;

  return Array.from({ length: count }, (_, frame) => {
    const ms = frame * FRAME_SECONDS * 1000;
    const found = moments.findIndex(([time]) => time >= ms);
    const next = found === -1 ? moments.length - 1 : Math.max(1, found);
    const [startMs, startSound, startHz, startLevel] = moments[next - 1]!;
    const [endMs, endSound, endHz, endLevel] = moments[next]!;
    const share = Math.min(1, Math.max(0, (ms - startMs) / (endMs - startMs)));
    const isCut = startHz > 0 !== endHz > 0;
    const mix = isCut ? Math.round(share) : share;
    const between = (a: number, b: number) => a + (b - a) * mix;
    const level = between(startLevel, endLevel) / DIGIT_DECIBELS;
    const hz = between(startHz, endHz);
    const a = digitsOf(startSound);
    const b = digitsOf(endSound);
    const mouth = a.map((digit, i) => {
      const value = between(digit, b[i]!) + (i < BREATHS ? 0 : level);

      return Math.min(63, Math.max(0, Math.round(value)));
    });

    return [hz > 0 ? pitchOf(hz) : 0, ...mouth].map((digit) => DIGITS[digit]).join("");
  }).join("");
}

export const KA = utter(
  [0, "k", 0, -4],
  [30, "k", 0, -10],
  [45, "a", 290, -2],
  [90, "a", 300, 0],
  [180, "ae", 285, -3],
  [225, "ae", 240, -16],
);

export const TEE = utter(
  [0, "s", 0, -2],
  [45, "s", 0, -9],
  [60, "ee", 246, -2],
  [120, "ee", 252, 0],
  [195, "ee", 235, -14],
);

export const NAH = utter(
  [0, "n", 228, -8],
  [45, "n", 236, -4],
  [75, "ae", 286, 0],
  [150, "a", 298, 0],
  [240, "h", 0, -8],
  [285, "h", 0, -24],
);

export const SHER = utter(
  [0, "sh", 0, -14],
  [75, "sh", 0, -2],
  [90, "er", 262, -1],
  [165, "er", 247, 0],
  [240, "n", 212, -14],
);

export const YOH = utter(
  [0, "ee", 262, -8],
  [45, "er", 280, -2],
  [105, "oh", 288, 0],
  [195, "oh", 270, -3],
  [255, "high", 440, -16],
);

export const HIGH = utter(
  [0, "h", 0, -10],
  [30, "oh", 420, -3],
  [75, "high", 548, 0],
  [165, "high", 530, -4],
  [225, "high", 440, -18],
);

export const OW = utter(
  [0, "girlOh", 395, -1],
  [45, "girlOh", 390, 0],
  [105, "girlEh", 345, -5],
  [165, "girlOh", 285, -14],
  [210, "n", 230, -24],
);

export const WHEE = utter(
  [0, "girlOh", 490, -8],
  [45, "girlEh", 583, 0],
  [120, "ee", 560, -2],
  [210, "girlEh", 485, -4],
  [270, "girlOh", 396, -18],
);

export const DEH = utter(
  [0, "k", 0, -12],
  [15, "manR", 106, -4],
  [60, "manE", 134, 0],
  [135, "manE", 152, 0],
  [210, "manN", 146, -16],
);

export const RAI = utter(
  [0, "manR", 104, -6],
  [75, "manR", 128, -1],
  [150, "manEye", 172, 0],
  [225, "manE", 160, -3],
  [270, "k", 0, -10],
);

export const NOH = utter(
  [0, "manN", 122, -8],
  [60, "manN", 128, -5],
  [105, "manOh", 148, 0],
  [210, "manOh", 118, -4],
  [300, "manR", 88, -12],
);

export const MAN_S = utter(
  [0, "k", 0, -14],
  [45, "s", 0, -4],
  [135, "s", 0, -3],
  [210, "s", 0, -26],
);

export const CREAK = utter(
  [0, "creak", 108, -4],
  [90, "creak", 116, 0],
  [600, "creak", 104, -4],
  [900, "creak", 88, -5],
);

export const PUFF = utter(
  [0, "puff", 0, -16],
  [60, "puff", 0, 0],
  [135, "puffEnd", 0, -10],
  [165, "puffEnd", 0, -22],
  [195, "puffEnd", 0, -40],
);

export const TICK = utter([0, "hard", 0, 0], [15, "hard", 0, -4], [45, "hard", 0, -26]);

export const SNAP = utter(
  [0, "spring", 0, -3],
  [30, "spring", 0, 0],
  [150, "springEnd", 0, -10],
  [285, "springEnd", 0, -20],
  [405, "springEnd", 0, -32],
);

export const EXHALE = utter(
  [0, "hard", 0, -10],
  [45, "hard", 0, 0],
  [900, "hardEnd", 0, -9],
  [1305, "hardEnd", 0, -22],
);

export const GASP = utter(
  [0, "gasp", 0, -24],
  [150, "gasp", 0, 0],
  [240, "gasp", 0, -10],
  [285, "gasp", 0, -24],
);

export const SIGH = utter(
  [0, "sigh", 0, -20],
  [135, "sigh", 0, 0],
  [255, "sighEnd", 0, -10],
  [360, "sighEnd", 0, -20],
  [480, "sighEnd", 0, -32],
);
