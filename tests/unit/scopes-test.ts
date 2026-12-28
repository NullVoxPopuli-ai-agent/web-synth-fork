import { module, test } from "qunit";

import { type CborMap } from "#serum/cbor.ts";
import { compile, soundId } from "#serum/compile.ts";
import { addEffect, newPreset, writeValue } from "#serum/document.ts";
import { Morpher } from "#synth/morph.ts";
import { TAPS } from "#synth/taps.ts";
import { Trace } from "#synth/trace.ts";
import { buildWavetable, defaultShapes } from "#synth/wavetable.ts";

const SAMPLE_RATE = 48000;
const wavetable = buildWavetable(defaultShapes());

function load(edit?: (state: CborMap) => void, second?: (state: CborMap) => void) {
  const { state } = newPreset();

  edit?.(state);

  const { patch, files } = compile(state);
  const engine = new Morpher(SAMPLE_RATE);

  if (second) {
    const other = newPreset();

    second(other.state);
    patch.morph = compile(other.state).patch;
  }

  engine.handle({ type: "patch", patch, isNew: true });

  for (const file of files)
    engine.handle({ type: "sound", id: soundId(file), sound: { kind: "wavetable", wavetable } });

  return engine;
}

/** What the scopes get while a note plays, and what comes out */
function listen(engine: Morpher, names: string[]) {
  const left = new Float32Array(1280);
  const right = new Float32Array(1280);

  engine.handle({ type: "taps", names });
  engine.handle({ type: "note-on", note: 60, velocity: 0.8 });
  engine.process(left, right);

  return { left, right, taps: engine.status().taps };
}

const peak = (samples: Float32Array) => samples.reduce((top, x) => Math.max(top, Math.abs(x)), 0);

module("Unit | scopes", function () {
  test("only the chosen places are copied, and each status has what is new", function (assert) {
    const engine = load();

    assert.deepEqual(listen(engine, []).taps, {});

    const { left, right, taps } = listen(engine, [TAPS.output, TAPS.sources[0], TAPS.sources[1]]);

    assert.deepEqual(taps[TAPS.output], [left, right], "the output is what the speakers get");
    assert.true(peak(taps[TAPS.sources[0]]![0]) > 0.01, "oscillator A plays");
    assert.strictEqual(peak(taps[TAPS.sources[1]]![0]), 0, "oscillator B is off");
    assert.strictEqual(engine.status().taps[TAPS.output]![0].length, 0);
  });

  test("an effect shows what comes out of it", function (assert) {
    const engine = load((state) => {
      addEffect(state, 0, "FXUtils");
      addEffect(state, 0, "FXDistortion");
      writeValue(state, "FXDistortion", 1, "kParamEnable", 0);
      writeValue(state, "FXUtils", 0, "kParamLevelOut", 0);
    });
    const { taps } = listen(engine, [TAPS.sources[0], TAPS.effect(0), TAPS.effect(1)]);

    assert.notDeepEqual(taps[TAPS.effect(0)], taps[TAPS.sources[0]], "the effect changes it");
    assert.deepEqual(taps[TAPS.effect(1)], taps[TAPS.effect(0)], "an effect that is off does not");
  });

  test("a filter shows what comes out of it", function (assert) {
    const engine = load((state) => {
      writeValue(state, "VoiceFilter", 0, "kParamEnable", 1);
      writeValue(state, "VoiceFilter", 0, "kParamFreq", 0);
      writeValue(state, "RoutingSlot", 0, "kParamRoutingDest", 1);
    });
    const { taps } = listen(engine, [TAPS.sources[0], TAPS.filters[0]]);
    const filtered = peak(taps[TAPS.filters[0]]![0]);

    assert.true(filtered > 0);
    assert.true(filtered < peak(taps[TAPS.sources[0]]![0]) / 2);
  });

  test("while two presets morph, the output is the sound of both", function (assert) {
    const engine = load(
      (state) => writeValue(state, "wsMorph", 0, "wsPosition", 50),
      (state) => writeValue(state, "Oscillator", 0, "kParamOctave", 1),
    );
    const { left, right, taps } = listen(engine, [TAPS.output]);

    assert.true(peak(left) > 0.01);
    assert.deepEqual(taps[TAPS.output], [left, right]);
  });

  test("a steady note stands still, also when its wave crosses 0 many times", function (assert) {
    const trace = new Trace();
    const period = 217.3;
    const wave = (at: number) =>
      Math.sin((2 * Math.PI * at) / period) + 0.9 * Math.sin((6 * Math.PI * at) / period + 1);
    const phases: number[] = [];
    let at = 0;

    for (let i = 0; i < 40; i++) {
      const sound = Float32Array.from({ length: 1536 }, () => wave(at++));

      trace.push([sound, sound]);

      const start = trace.start(960, SAMPLE_RATE);

      phases.push((at - trace.left.length + start) / period);
    }

    // the first views still see the silence before the note
    const settled = phases.slice(5).map((phase) => phase - phases.at(-1)!);
    const drift = settled.map((phase) => Math.abs(phase - Math.round(phase)));

    assert.true(Math.max(...drift) < 0.01, `it moves by ${Math.max(...drift)} of a wave`);
  });
});
