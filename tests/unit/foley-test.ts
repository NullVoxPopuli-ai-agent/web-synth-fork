import { module, test } from "qunit";

import { fromLink, toLink } from "#files/share.ts";
import { FOLEY } from "#presets/foley.ts";
import { randomFrom, silence, toWaves } from "#presets/foley-render.ts";
import { WAVES } from "#presets/foley-waves.ts";
import { make } from "#presets/recipe.ts";
import { oscillatorFile } from "#serum/document.ts";
import { FRAME_SIZE } from "#synth/wavetable.ts";

/** What an oscillator plays when its position goes on by one wave per turn */
function read(waves: Float32Array, length: number) {
  return Array.from({ length }, (_, i) => {
    const x = (i % FRAME_SIZE) / FRAME_SIZE;

    return waves[i]! * (1 - x) + waves[i + FRAME_SIZE]! * x;
  });
}

module("foley", function () {
  for (const loops of [false, true]) {
    test(`a ${loops ? "loop" : "sound"} is the same again as a wavetable`, function (assert) {
      const random = randomFrom(1);
      const sound = silence((FRAME_SIZE * 6) / 42_192.3).map(
        (_, i) => Math.sin(i * i * 0.00001) * 0.5 + random(-0.1, 0.1),
      );
      const heard = read(toWaves(sound, loops), FRAME_SIZE * 6);
      const off = heard.map((value, i) => Math.abs(value - (sound[i] ?? 0)));

      assert.true(off.reduce((sum, value) => sum + value, 0) / off.length < 0.01);
    });
  }

  test("each sound is loud, ends, and is the same each time", function (assert) {
    for (const { name, isLoop, samples } of WAVES.values()) {
      const waves = samples();
      const last = waves.subarray(-FRAME_SIZE);

      assert.true(
        waves.every((value) => Number.isFinite(value)),
        name,
      );
      assert.true(
        waves.some((value) => Math.abs(value) > 0.5),
        name,
      );
      assert.strictEqual(
        last.every((value) => value === 0),
        !isLoop,
        name,
      );
    }
  });

  test("the wavetables are inside of the presets, and a link stays short", async function (assert) {
    for (const recipe of FOLEY) {
      const file = make(recipe);
      const link = await toLink(file, "");

      assert.true((link ?? "x".repeat(8000)).length < 8000, recipe.name);
      assert.notStrictEqual(oscillatorFile(file.state, 0)?.samples, undefined, recipe.name);
      assert.deepEqual((await fromLink(link!)).state, file.state, recipe.name);
    }
  });
});
