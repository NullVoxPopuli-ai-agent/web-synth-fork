import { BLOCK } from "./warp.ts";

/** Left and right */
export type Pair = [Float32Array, Float32Array];

export const newPair = (): Pair => [new Float32Array(BLOCK), new Float32Array(BLOCK)];
