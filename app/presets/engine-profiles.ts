/**
 * What machines and engines sound like, measured in recordings that are free for all (CC0): "100 CC0
 * SFX #2", "30 CC0 SFX loops", "50 CC0 Sci-Fi SFX" and "60 Sci-Fi SFX" by rubberduck, "Fans and
 * Drones" by Benjamin Burnes, "Electromagnetic Sounds" by NazdyNate, a retro arcade pack, and two car
 * engines of the Oculus Audio Pack (CC BY 4.0, see the README). No part of the recordings is in here.
 */
export interface Engine {
  /**
   * The noise, in 32 bands from 30 Hz to 16 kHz that are equally wide for the ear, one character
   * each: 1 dB per step, up to "_" for the loudest
   */
  noise: string;
  /** What hums and whines: its pitch in Hz and its loudness */
  tones: string;
  /** How the lows, the mids and the highs get louder and quieter: times per second, and how much */
  beats: [hz: number, depth: number][];
}

/** A big machine behind a wall */
export const LOW_MACHINE: Engine = {
  noise: "fklojjifddcZaZXXWYZZXWTPRRQOHCBA",
  tones: `
    82:71 108:22 135:99 161:22 188:81 352:25 404:11 457:10 486:8 539:15 647:7 782:4 809:4 891:5
    999:3 1295:6 1374:3 1646:2 1781:2 1942:2
  `,
  beats: [
    [1.7, 0.35],
    [15.7, 0.29],
    [7.5, 0.27],
  ],
};

/** A machine that throbs four times per second */
export const THROB: Engine = {
  noise: "Ycrtopimsz_ojjgghbcZYXWUSPPJ9B84",
  tones: "158:84 4693:2 5953:1",
  beats: [
    [4.2, 0.77],
    [4.2, 0.75],
    [2.9, 0.35],
  ],
};

/** Three hums in a dark hall */
export const DARK_HALL: Engine = {
  noise: "anmlqvmjqmhkmnknggeebfadWVWaTKFF",
  tones: "100:57 199:31 305:99",
  beats: [
    [1.4, 0.36],
    [0.8, 0.51],
    [1.9, 0.32],
  ],
};

/** The machine room of a spaceship */
export const CONTROL_ROOM: Engine = {
  noise: "MGELRYkjveXksusnmllnljiigefZUSPF",
  tones: "390:43 516:39 545:99 938:20 1031:24 1298:28",
  beats: [
    [4.2, 0.35],
    [1.8, 0.29],
    [5.0, 0.34],
  ],
};

/** Something that pulses six times per second */
export const PULSE_CORE: Engine = {
  noise: "ehv_zswswy--xolmjjjhdeabYXVRRMED",
  tones: "211:99",
  beats: [
    [6.3, 0.43],
    [4.7, 0.49],
    [6.2, 0.33],
  ],
};

/** A fan with a deep hum */
export const FAN: Engine = {
  noise: "acZWVUUWXXXXWVUVZTXTQNMKLMMMMG94",
  tones: `
    76:99 152:11 1526:2 1585:2 1819:2 2057:2 2877:2 3111:1 3170:1 3290:1 3407:1 3466:1 3524:1
    3583:1 4286:1 4699:1 4758:1 4816:1 4934:1 5168:1 5227:1 5285:1 5754:1 6636:1 6870:1
  `,
  beats: [
    [23.9, 0.06],
    [13.5, 0.32],
    [4.9, 0.28],
  ],
};

/** The engine of an arcade game */
export const ARCADE: Engine = {
  noise: "chrikeddcacYabbdihiggfcXVPBAEFA7",
  tones: "129:99 258:92 387:20 516:16 645:6 773:6",
  beats: [
    [2.8, 0.17],
    [15.2, 0.18],
    [4.8, 0.45],
  ],
};

/** The magnetic field of a room full of electronics */
export const FIELD: Engine = {
  noise: "okZXVUQSSSSTUVVWXXYXVTTVXXVUUVUS",
  tones: `
    59:99 179:48 299:42 419:15 539:20 659:17 779:24 899:19 1020:26 1140:9 1260:16 1380:22 1500:28
    1740:21 1860:13 2101:7 2221:6 2341:14 2461:15 2581:5 2701:9 2821:9 2941:6 3062:10 3182:5
    3302:6 3422:3 3782:7 4143:4 4263:3 4623:5 4983:3 5104:3 5944:3 6305:2 6425:2
  `,
  beats: [
    [20.1, 0.28],
    [20.2, 0.41],
    [0.4, 0.61],
  ],
};

/** A car that goes fast */
export const CAR_FAST: Engine = {
  noise: "rsmmikhhggegefijikjiiiggeddbaZWS",
  tones: `
    53:18 85:37 126:31 167:99 293:20 319:12 337:21 378:13 463:39 504:52 545:23 589:12 630:10
    671:16 715:11 756:8 797:5 923:9 1008:10 1260:8 1427:6 1764:7
  `,
  beats: [
    [15.7, 0.25],
    [16.3, 0.19],
    [5.9, 0.33],
  ],
};

/** A car that waits */
export const CAR_SLOW: Engine = {
  noise: "inifdihfhgabaWghhebZZXWUUTSSRSRP",
  tones: "50:9 67:99 135:51 202:27 270:22 319:21 554:8 604:17",
  beats: [
    [1.5, 0.13],
    [1.5, 0.33],
    [8.4, 0.31],
  ],
};

/** A warp field */
export const WARP: Engine = {
  noise: "JZTWVgmrvzw_yzoklrmypiikpnokeVWT",
  tones: "85:3 1093:40 1614:9 2754:10",
  beats: [
    [2.6, 0.31],
    [2.3, 0.3],
    [0.5, 0.31],
  ],
};

/** A drive with a lot of air */
export const DRIVE: Engine = {
  noise: "Wyrqdlqvrvrutxrnqtvx_ponux_xugjf",
  tones: "91:45 1740:11",
  beats: [
    [0.4, 0.35],
    [6.6, 0.33],
    [6.7, 0.3],
  ],
};

/** A door that lets the air out */
export const BLAST: Engine = {
  noise: "y_-soryupilgkhfjmtpntnt_vynihYMM",
  tones: "",
  beats: [
    [0.4, 0.87],
    [0.5, 0.9],
    [0.5, 0.9],
  ],
};

/** A rocket */
export const ROCKET: Engine = {
  noise: "jw_svjhjeemgigYMB000000000000000",
  tones: "126:51 5142:1 6460:1 6472:1",
  beats: [
    [0.5, 0.9],
    [0.5, 0.9],
    [1.5, 0.9],
  ],
};
