import { BASICS } from "./basics.ts";
import { BASSES } from "./bass.ts";
import { BELLS } from "./bells.ts";
import { DOOM } from "./doom.ts";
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
  ["Built in", BASICS],
  ["Built in: bells", BELLS],
  ["Built in: glitch-hop", GLITCH_HOP],
  ["Built in: bass", BASSES],
  ["Built in: like GHOST DATA", DREAMSYNTH],
  ["Built in: like DOOM", DOOM],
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
