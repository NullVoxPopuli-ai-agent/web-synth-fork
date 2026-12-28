import { module, test } from "qunit";

import { DEEP, speech } from "#presets/speech.ts";

module("Unit | speech", function () {
  test("a word becomes a mouth, a voice and a breath", function (assert) {
    const [mouth, voice, breath] = Object.values(speech(DEEP, "h ah:3 ee:3 ."));

    for (const curve of [mouth, voice, breath]) {
      assert.deepEqual(
        curve?.xs,
        curve?.xs.toSorted((a, b) => a - b),
        "time only goes forward",
      );
      assert.strictEqual(curve?.xs[0], 0);
      assert.strictEqual(curve?.xs.at(-1), 1);
    }

    assert.true(mouth?.ys.includes(DEEP["ah"] ?? NaN), "the mouth opens for the ah");
    assert.true(mouth?.ys.includes(DEEP["ee"] ?? NaN), "and moves on to the ee");
    assert.strictEqual(voice?.ys.at(-1), 0, "the voice is silent at the end");
    assert.true(Math.max(...(breath?.ys ?? [])) > 0, "the h is a breath");
  });
});
