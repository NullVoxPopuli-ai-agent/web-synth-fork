import { ARGENT_ARPS } from "./argent-arps.ts";
import { ARGENT_METAL } from "./argent-metal.ts";
import { ARGENT_TEXTURES } from "./argent-textures.ts";
import { BASICS } from "./basics.ts";
import { BASSES } from "./bass.ts";
import { BELLS } from "./bells.ts";
import { DREAM_ARPS } from "./dream-arps.ts";
import { DREAM_TEXTURES } from "./dream-textures.ts";
import { DREAMSYNTH } from "./dreamsynth.ts";
import { GLITCH_HOP } from "./glitch-hop.ts";
import { make, type Recipe } from "./recipe.ts";

import type { SerumFile } from "#serum/container.ts";

export interface Starter {
  id: string;
  name: string;
  folder: string;
  tags: string[];
  make: () => SerumFile;
}

const FOLDERS: [folder: string, recipes: Recipe[]][] = [
  ["Basics", BASICS],
  ["Bells", BELLS],
  ["Glitch-hop", GLITCH_HOP],
  ["Bass", BASSES],
  ["Dreamsynth", [...DREAMSYNTH, ...DREAM_TEXTURES, ...DREAM_ARPS]],
  ["Argent metal", [...ARGENT_METAL, ...ARGENT_TEXTURES, ...ARGENT_ARPS]],
];

/** Presets of our own, so that there is something to play before the user adds their own */
export const STARTERS: Starter[] = FOLDERS.flatMap(([folder, recipes]) =>
  recipes.map((recipe) => ({
    id: `starter:${recipe.name}`,
    name: recipe.name,
    folder,
    tags: recipe.tags,
    make: () => make(recipe),
  })),
);
