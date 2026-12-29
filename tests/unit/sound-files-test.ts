import QUnit, { module, test } from "qunit";

import { readSfz } from "#files/sfz.ts";
import { onSoundThread } from "#files/sound-thread.ts";
import { readWav } from "#files/wav.ts";
import { STARTERS } from "#presets/starters.ts";
import { compile } from "#serum/compile.ts";
import { copyState, fillTables } from "#serum/document.ts";
import { buildWavetable } from "#synth/wavetable.ts";
import { sine, text, u32, wavBytes } from "#test-helpers/audio.ts";

module("Unit | sound files", function () {
  test("WAV with the frame size of a wavetable", function (assert) {
    const samples = sine(1024, 1);
    const wav = readWav(wavBytes(samples, 44100, [["clm ", text("<!>1024 10000000 wavetable")]]));

    assert.strictEqual(wav?.frameSize, 1024);
    assert.strictEqual(wav?.sampleRate, 44100);
    assert.strictEqual(wav?.channels[0]?.length, 1024);
    assert.true(samples.every((x, i) => Math.abs(x - wav!.channels[0]![i]!) < 0.0001));
  });

  test("WAV with a loop and a root note", function (assert) {
    const loop = [...u32(0), ...u32(0), ...u32(10), ...u32(49), ...u32(0), ...u32(0)];
    const smpl = [
      ...[...u32(0), ...u32(0), ...u32(0), ...u32(57), ...u32(0)],
      ...[...u32(0), ...u32(0), ...u32(1), ...u32(0)],
      ...loop,
    ];
    const wav = readWav(wavBytes(sine(100, 1), 48000, [["smpl", smpl]]));

    assert.strictEqual(wav?.root, 57);
    assert.deepEqual(wav?.loop, { start: 10, end: 50 });
  });

  test("another thread makes the same wavetable, and leaves the samples here", async function (assert) {
    const samples = Float32Array.from(sine(4096, 3));
    const wavetable = await onSoundThread("table", { samples });

    assert.true(QUnit.equiv(wavetable, buildWavetable(samples)));
    assert.strictEqual(samples.length, 4096);
  });

  test("a sound that nobody waits for anymore is not computed", async function (assert) {
    const controller = new AbortController();
    const first = onSoundThread("wave", { name: "Dark Crash" }, controller.signal);
    const second = onSoundThread("wave", { name: "Thin Crash" }, controller.signal);
    const third = onSoundThread("wave", { name: "Sonar Ping" });

    controller.abort();
    await assert.rejects(second, /abort/i);
    assert.strictEqual((await first).wavetable.frames, 56, "one that started comes to its end");
    assert.true((await third).frames > 0);
    await assert.rejects(onSoundThread("wave", { name: "Nothing" }), /no wave/);
  });

  test("a built-in preset opens without its waves, and a file gets them", async function (assert) {
    const starter = STARTERS.find(({ name }) => name === "Big Dark Crash")!;
    const { state } = starter.sketch();

    assert.deepEqual(
      compile(state).files.map(({ wave }) => wave),
      ["Dark Crash"],
    );

    // a copy also knows which waves it needs
    const copy = copyState(state);

    await fillTables(copy, (name) => onSoundThread("samples", { name }));
    assert.true(QUnit.equiv(copy, starter.make().state));
  });

  test("something else is not a WAV", function (assert) {
    assert.strictEqual(readWav(new Uint8Array(100)), undefined);
  });

  test("SFZ instruments", function (assert) {
    const regions = readSfz(`
      // a comment
      <control> default_path=samples/
      <global> volume=-6
      <group> lovel=64 hivel=127
      <region> sample=Grand Piano C4.wav lokey=c4 hikey=e4 pitch_keycenter=60
      <region> key=65 sample=low\\F4.wav tune=-20
      <group>
      <region> sample=soft.wav loop_mode=loop_continuous loop_start=5 loop_end=99
    `);

    assert.deepEqual(
      regions.map(({ sample, lowKey, highKey, root, lowVelocity }) => ({
        ...{ sample, lowKey, highKey, root, lowVelocity },
      })),
      [
        {
          sample: "samples/Grand Piano C4.wav",
          lowKey: 60,
          highKey: 64,
          root: 60,
          lowVelocity: 64,
        },
        { sample: "samples/low/F4.wav", lowKey: 65, highKey: 65, root: 65, lowVelocity: 64 },
        { sample: "samples/soft.wav", lowKey: 0, highKey: 127, root: undefined, lowVelocity: 0 },
      ],
    );
    assert.strictEqual(regions[1]?.tune, -0.2);
    assert.deepEqual(regions[2]?.loop, { start: 5, end: 100 });
  });
});
