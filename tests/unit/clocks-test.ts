import { module, test } from "qunit";

import { CLOCKS } from "#presets/clocks.ts";
import { FOLEY } from "#presets/foley.ts";
import { make } from "#presets/recipe.ts";
import { compile } from "#serum/compile.ts";
import { Engine } from "#synth/engine.ts";
import { buildWavetable } from "#synth/wavetable.ts";

const RATE = 48_000;
const BLOCK = 128;

function play(name: string, note: number, seconds: number) {
  const recipe = [...CLOCKS, ...FOLEY].find((it) => it.name === name);

  if (!recipe) throw new Error(`There is no ${name}`);

  const { patch, files } = compile(make(recipe).state);
  const engine = new Engine(RATE);

  engine.handle({ type: "patch", patch, isNew: true });

  for (const { kind, path, samples } of files) {
    if (samples) {
      const sound = { kind: "wavetable" as const, wavetable: buildWavetable(samples) };

      engine.handle({ type: "sound", id: `${kind}:${path}`, sound });
    }
  }

  engine.handle({ type: "note-on", note, velocity: 0.8 });

  const left = new Float32Array(Math.floor((seconds * RATE) / BLOCK) * BLOCK);
  const right = new Float32Array(left.length);

  for (let i = 0; i < left.length; i += BLOCK)
    engine.process(left.subarray(i, i + BLOCK), right.subarray(i, i + BLOCK));

  return left;
}

const loudest = (sound: Float32Array, from: number, to: number) =>
  sound
    .subarray(from * RATE, to * RATE)
    .reduce((most, value) => Math.max(most, Math.abs(value)), 0);

module("clocks", function () {
  for (const note of [36, 60, 72]) {
    test(`it is quiet between two ticks, also on key ${note}`, function (assert) {
      const sound = play("Wall Clock", note, 2);

      assert.true(loudest(sound, 0, 0.15) > 0.2);
      assert.true(loudest(sound, 0.3, 0.9) < loudest(sound, 0, 0.15) * 0.05);
      assert.true(loudest(sound, 0.95, 1.2) > 0.2);
    });
  }

  test("a sound that follows the key is only slower on a low key", function (assert) {
    const [low, middle] = [play("The Big One", 36, 4), play("The Big One", 60, 1)];
    const level = (sound: Float32Array, from: number, length: number) =>
      Math.sqrt(sound.subarray(from, from + length).reduce((sum, it) => sum + it * it, 0) / length);
    let off = 0;
    let all = 0;

    for (let i = 0; i < 90; i++) {
      const wanted = level(middle, i * 480, 480);

      off += Math.abs(level(low, i * 1920, 1920) - wanted);
      all += wanted;
    }

    assert.true(off / all < 0.1, `${off / all}`);
  });
});
