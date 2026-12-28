import { ARGENT_ARPS } from "./argent-arps.ts";
import { ARGENT_METAL } from "./argent-metal.ts";
import { ARGENT_TEXTURES } from "./argent-textures.ts";
import { CHORD_ARPS } from "./arp-chords.ts";
import { RIFF_ARPS } from "./arp-riffs.ts";
import { BASICS } from "./basics.ts";
import { BASSES } from "./bass.ts";
import { BELLS } from "./bells.ts";
import { DREAM_ARPS } from "./dream-arps.ts";
import { DREAM_TEXTURES } from "./dream-textures.ts";
import { DREAMSYNTH } from "./dreamsynth.ts";
import { GLITCH_HOP } from "./glitch-hop.ts";
import { PSYTRANCE } from "./psytrance.ts";
import { make, type Recipe } from "./recipe.ts";

import type { SerumFile } from "#serum/container.ts";

export interface Starter {
  id: string;
  name: string;
  folder: string;
  /** Arpeggios are in the list of arpeggios too */
  alsoIn?: string;
  tags: string[];
  make: () => SerumFile;
}

const ARPS = "Arps";

const FOLDERS: [folder: string, recipes: Recipe[]][] = [
  ["Basics", BASICS],
  ["Bells", BELLS],
  ["Glitch-hop", GLITCH_HOP],
  ["Bass", BASSES],
  [ARPS, [...CHORD_ARPS, ...RIFF_ARPS]],
  ["Psytrance", PSYTRANCE],
  ["Dreamsynth", [...DREAMSYNTH, ...DREAM_TEXTURES, ...DREAM_ARPS]],
  ["Argent metal", [...ARGENT_METAL, ...ARGENT_TEXTURES, ...ARGENT_ARPS]],
];

const isArp = ({ pattern, settings }: Recipe) =>
  pattern !== undefined || settings["Arp 0"]?.kParamEnabled === true;

/** Presets of our own, so that there is something to play before the user adds their own */
export const STARTERS: Starter[] = FOLDERS.flatMap(([folder, recipes]) =>
  recipes.map((recipe) => ({
    id: `starter:${recipe.name}`,
    name: recipe.name,
    folder,
    alsoIn: folder !== ARPS && isArp(recipe) ? ARPS : undefined,
    tags: recipe.tags,
    make: () => make(recipe),
  })),
);
