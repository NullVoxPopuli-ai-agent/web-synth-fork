import { ARCADIA } from "./arcadia.ts";
import { ARGENT_ARPS } from "./argent-arps.ts";
import { ARGENT_METAL } from "./argent-metal.ts";
import { ARGENT_TEXTURES } from "./argent-textures.ts";
import { CHORD_ARPS } from "./arp-chords.ts";
import { RIFF_ARPS } from "./arp-riffs.ts";
import { ARTIST_SOUNDS } from "./artist-sounds.ts";
import { FRENCH_ELECTRO, FRENCH_HOUSE, LIQUID_NEURO, PSY_ROCK } from "./artist-styles.ts";
import { BASICS } from "./basics.ts";
import { BASSES } from "./bass.ts";
import { COLOR_BASS, MIDTEMPO, NEUROFUNK } from "./bass-styles.ts";
import { BELLS } from "./bells.ts";
import { BOUNCE } from "./bounce.ts";
import { DARIACORE, DECONSTRUCTED, HEXD } from "./chaos-styles.ts";
import { CLOCKS } from "./clocks.ts";
import { AMAPIANO, DRIFT_PHONK, GQOM, HARD_TECHNO } from "./club-styles.ts";
import { CORE_SOUNDS } from "./core-sounds.ts";
import { DIDGERIDOO } from "./didgeridoo.ts";
import { DREAM_ARPS } from "./dream-arps.ts";
import { DREAM_TEXTURES } from "./dream-textures.ts";
import { DREAMSYNTH } from "./dreamsynth.ts";
import { DREAM_MACHINES, DREAMWAVE, RETROWAVE } from "./dreamwave.ts";
import { CYMBALS, SNARES } from "./drums.ts";
import { EIGHTIES, VHS } from "./eighties.ts";
import { ENGINES } from "./engines.ts";
import { FOLEY } from "./foley.ts";
import { GENRE_SOUNDS } from "./genre-sounds.ts";
import { GLITCH_HOP } from "./glitch-hop.ts";
import { GLITCH_VOCALS } from "./glitch-vocals.ts";
import { GOTH_SOUNDS } from "./goth-sounds.ts";
import {
  AGGROTECH,
  COLDWAVE,
  DARKWAVE,
  EBM,
  FUTUREPOP,
  INDUSTRIAL,
  WITCH_HOUSE,
} from "./goth-styles.ts";
import { GROWLS } from "./growls.ts";
import { HYPERPOP } from "./hyperpop.ts";
import { KICKS } from "./kicks.ts";
import { ATMOSPHERIC, HARDWAVE, KAWAII } from "./melodic-styles.ts";
import { MORE_COLOR_BASS, MORE_MIDTEMPO } from "./more-bass-styles.ts";
import { MORE_DARIACORE, MORE_DECONSTRUCTED, MORE_HEXD } from "./more-chaos-styles.ts";
import {
  MORE_AMAPIANO,
  MORE_DRIFT_PHONK,
  MORE_GQOM,
  MORE_HARD_TECHNO,
} from "./more-club-styles.ts";
import { MORE_DREAMSYNTH } from "./more-dreamsynth.ts";
import { MORE_ATMOSPHERIC, MORE_HARDWAVE, MORE_KAWAII } from "./more-melodic-styles.ts";
import { MORE_NEUROFUNK } from "./neurofunk.ts";
import { CYBERPUNK, SYNTHWAVE } from "./night-styles.ts";
import { PHAT } from "./phat.ts";
import { PSYTRANCE } from "./psytrance.ts";
import { REAL_CHOPS } from "./real-chops.ts";
import { make, type Recipe } from "./recipe.ts";
import { REWORKED_SOUNDS } from "./reworked-sounds.ts";
import { SERVER_FARMS } from "./server-farm.ts";
import { SHAPE_SOUNDS } from "./shape-sounds.ts";
import { SHREDDED } from "./shredded.ts";
import { SITARS } from "./sitar.ts";
import { SLAP_HOUSE } from "./slap-house.ts";
import { STRINGS } from "./strings.ts";
import { MORE_SYNTHWAVE } from "./synthwave.ts";
import { VOCAL_CHOPS } from "./vocal-chops.ts";
import { VOCALS } from "./vocals.ts";
import { WHIMSY } from "./whimsy.ts";

import type { SerumFile } from "#serum/container.ts";

export interface Starter {
  id: string;
  name: string;
  folder: string;
  /** Arpeggios are in the list of arpeggios too */
  alsoIn?: string;
  tags: string[];
  make: () => SerumFile;
  /** Does not compute the wavetables, which `fillTables` or the synth do later */
  sketch: () => SerumFile;
  /** The same as `hasOnlyDefaultShapes` of the preset, without making it */
  hasOnlyDefaultShapes: boolean;
}

const ARPS = "Arps";

const FOLDERS: [folder: string, recipes: Recipe[]][] = [
  ["Basics", BASICS],
  ["Phat", PHAT],
  ["Arcadia", ARCADIA],
  ["Bells", BELLS],
  ["Glitch-hop", GLITCH_HOP],
  ["Bass", BASSES],
  ["Growls", GROWLS],
  ["Bouncy", BOUNCE],
  ["Kicks", KICKS],
  ["Snares", SNARES],
  ["Cymbals", CYMBALS],
  [ARPS, [...CHORD_ARPS, ...RIFF_ARPS]],
  ["Strings", STRINGS],
  ["Sitar", SITARS],
  ["Vocal", [...VOCALS, ...VOCAL_CHOPS, ...GLITCH_VOCALS, ...REAL_CHOPS, ...SHREDDED]],
  ["Hyperpop", HYPERPOP],
  ["Whimsy", WHIMSY],
  ["Cyberpunk", [...CYBERPUNK, ...SERVER_FARMS]],
  ["Didgeridoo", DIDGERIDOO],
  ["Slap house", SLAP_HOUSE],
  ["Synthwave", [...SYNTHWAVE, ...MORE_SYNTHWAVE, ...RETROWAVE]],
  ["Dreamwave", DREAMWAVE],
  ["VHS", VHS],
  ["80s", EIGHTIES],
  ["French house", FRENCH_HOUSE],
  ["French electro", FRENCH_ELECTRO],
  ["Psy rock", PSY_ROCK],
  ["Liquid neuro", LIQUID_NEURO],
  ["Darkwave", DARKWAVE],
  ["Coldwave", COLDWAVE],
  ["EBM", EBM],
  ["Aggrotech", AGGROTECH],
  ["Industrial", INDUSTRIAL],
  ["Futurepop", FUTUREPOP],
  ["Witch house", WITCH_HOUSE],
  ["Color bass", [...COLOR_BASS, ...MORE_COLOR_BASS]],
  ["Kawaii future bass", [...KAWAII, ...MORE_KAWAII]],
  ["Hardwave", [...HARDWAVE, ...MORE_HARDWAVE]],
  ["Midtempo bass", [...MIDTEMPO, ...MORE_MIDTEMPO]],
  ["Neurofunk", [...NEUROFUNK, ...MORE_NEUROFUNK]],
  ["Drift phonk", [...DRIFT_PHONK, ...MORE_DRIFT_PHONK]],
  ["Gqom", [...GQOM, ...MORE_GQOM]],
  ["Amapiano", [...AMAPIANO, ...MORE_AMAPIANO]],
  ["Hard techno", [...HARD_TECHNO, ...MORE_HARD_TECHNO]],
  ["Atmospheric drum and bass", [...ATMOSPHERIC, ...MORE_ATMOSPHERIC]],
  ["Dariacore", [...DARIACORE, ...MORE_DARIACORE]],
  ["Deconstructed club", [...DECONSTRUCTED, ...MORE_DECONSTRUCTED]],
  ["Hexd", [...HEXD, ...MORE_HEXD]],
  ["Psytrance", PSYTRANCE],
  [
    "Dreamsynth",
    [...DREAMSYNTH, ...DREAM_TEXTURES, ...DREAM_ARPS, ...MORE_DREAMSYNTH, ...DREAM_MACHINES],
  ],
  ["Argent metal", [...ARGENT_METAL, ...ARGENT_TEXTURES, ...ARGENT_ARPS]],
  ["Sci-fi engines", ENGINES],
  ["Foley", FOLEY],
  ["Clocks", CLOCKS],
];

const MORE: Record<string, Recipe[]>[] = [
  GOTH_SOUNDS,
  ARTIST_SOUNDS,
  GENRE_SOUNDS,
  CORE_SOUNDS,
  REWORKED_SOUNDS,
  SHAPE_SOUNDS,
];

const isArp = ({ pattern, settings }: Recipe) =>
  pattern !== undefined || settings["Arp 0"]?.kParamEnabled === true;

/** A recipe has no way to name a file, so only its own waves are something else */
const playsDefaultShapes = ({ settings, waves = {} }: Recipe) =>
  [0, 1, 2].every((id) => {
    const { kParamEnable = id === 0, kParamType } = settings[`Oscillator ${id}`] ?? {};

    return !kParamEnable || (!waves[id] && !kParamType);
  });

/** Presets of our own, so that there is something to play before the user adds their own */
export const STARTERS: Starter[] = FOLDERS.flatMap(([folder, recipes]) =>
  [...recipes, ...MORE.flatMap((sounds) => sounds[folder] ?? [])].map((recipe) => ({
    id: `starter:${recipe.name}`,
    name: recipe.name,
    folder,
    alsoIn: folder !== ARPS && isArp(recipe) ? ARPS : undefined,
    tags: recipe.tags,
    make: () => make(recipe),
    sketch: () => make(recipe, true),
    hasOnlyDefaultShapes: playsDefaultShapes(recipe),
  })),
);
