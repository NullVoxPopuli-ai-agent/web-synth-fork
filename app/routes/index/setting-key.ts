import type { ModSlot } from "#serum/document.ts";

/** Names one setting of the preset, for attributes and menus */
export const settingKey = ({ type, id, name }: Pick<ModSlot, "type" | "id" | "name">) =>
  `${type}.${id}.${name}`;
