import { module, test } from "qunit";

import { type CborMap } from "#serum/cbor.ts";
import { addNote, setClipLength, STEP } from "#serum/clips.ts";
import { compile, soundId } from "#serum/compile.ts";
import { addEffect, newPreset, writeModSlot, writeValue } from "#serum/document.ts";
import { Engine } from "#synth/engine.ts";
import { Morpher } from "#synth/morph.ts";
import { EFFECT_NAMES, fromKnob, MODULES, SHAPES, toKnob } from "#synth/params.ts";
import { SOURCES } from "#synth/patch.ts";
import { buildWavetable, defaultShapes } from "#synth/wavetable.ts";

const SAMPLE_RATE = 48000;
const wavetable = buildWavetable(defaultShapes());

function load(edit?: (state: CborMap) => void) {
  const { state } = newPreset();

  edit?.(state);

  const { patch, files } = compile(state);
  const engine = new Engine(SAMPLE_RATE);

  engine.handle({ type: "patch", patch, isNew: true });

  for (const file of files) {
    engine.handle({ type: "sound", id: soundId(file), sound: { kind: "wavetable", wavetable } });
  }

  return engine;
}

function render(engine: Engine, seconds: number) {
  const left = new Float32Array(Math.round(seconds * SAMPLE_RATE));

  engine.process(left, new Float32Array(left.length));

  return left;
}

const play = (engine: Engine, note: number) =>
  engine.handle({ type: "note-on", note, velocity: 0.8 });
const letGo = (engine: Engine, note: number) =>
  engine.handle({ type: "note-off", note, velocity: 0.5 });
const peak = (samples: Float32Array) => samples.reduce((top, x) => Math.max(top, Math.abs(x)), 0);

/** Counts how often a sine goes up through 0 */
function frequency(samples: Float32Array) {
  const crossings: number[] = [];

  for (let i = 1; i < samples.length; i++) {
    const a = samples[i - 1]!;
    const b = samples[i]!;

    if (a < 0 && b >= 0) crossings.push(i - 1 + a / (a - b));
  }

  return ((crossings.length - 1) * SAMPLE_RATE) / (crossings.at(-1)! - crossings[0]!);
}

/** The notes that sound in each of the next sixteenths, at 120 BPM */
const sixteenths = (engine: Engine, count: number) =>
  Array.from({ length: count }, () => {
    render(engine, 0.03);

    const hz = frequency(render(engine, 0.08));

    render(engine, 0.015);

    return Math.round(69 + 12 * Math.log2(hz / 440));
  });

module("Unit | engine", function () {
  test("a note has the right pitch, and stops after the key goes up", function (assert) {
    const engine = load();

    assert.strictEqual(peak(render(engine, 0.05)), 0, "silent without notes");

    play(engine, 69);
    render(engine, 0.1);
    assert.true(Math.abs(frequency(render(engine, 0.4)) - 440) < 0.5, "A4 is 440 Hz");

    letGo(engine, 69);
    render(engine, 0.3);
    assert.strictEqual(peak(render(engine, 0.05)), 0);
    assert.strictEqual(engine.status().voices, 0);
  });

  test("the bend and the octave change the pitch", function (assert) {
    const engine = load((state) => writeValue(state, "Oscillator", 0, "kParamOctave", 1));

    play(engine, 57);
    render(engine, 0.1);
    assert.true(Math.abs(frequency(render(engine, 0.3)) - 440) < 0.5);

    engine.handle({ type: "bend", value: 1 });
    render(engine, 0.05);
    assert.true(Math.abs(frequency(render(engine, 0.3)) - 440 * 2 ** (2 / 12)) < 0.5);

    engine.handle({ type: "bend", value: -1 });
    render(engine, 0.05);
    assert.true(Math.abs(frequency(render(engine, 0.3)) - 440 * 2 ** (-2 / 12)) < 0.5);
  });

  test("the sustain pedal holds notes", function (assert) {
    const engine = load();

    engine.handle({ type: "sustain", isDown: true });
    play(engine, 60);
    render(engine, 0.1);
    letGo(engine, 60);
    render(engine, 0.3);
    assert.true(peak(render(engine, 0.05)) > 0.05);

    engine.handle({ type: "sustain", isDown: false });
    render(engine, 0.3);
    assert.strictEqual(peak(render(engine, 0.05)), 0);
  });

  test("mono plays one note, and polyphony has a limit", function (assert) {
    const mono = load((state) => writeValue(state, "Global", 0, "kParamMonoToggle", 1));

    for (const note of [48, 52, 55]) play(mono, note);
    render(mono, 0.1);
    assert.strictEqual(mono.status().voices, 1);

    const poly = load((state) => writeValue(state, "Global", 0, "kParamPolyCount", 4));

    for (let note = 40; note < 52; note++) play(poly, note);
    render(poly, 0.1);
    assert.strictEqual(poly.status().voices, 4);
  });

  test("a macro moves the setting that it modulates", function (assert) {
    const engine = load((state) => {
      writeModSlot(state, {
        ...{ index: 0, source: SOURCES.macro, aux: 0, amount: 50, isBipolar: false },
        ...{ type: "Oscillator", id: 0, name: "kParamPan" },
      });
      writeValue(state, "Macro", 0, "kParamValue", 100);
    });

    play(engine, 60);
    render(engine, 0.1);
    // the middle, and half of the whole range
    assert.deepEqual([...engine.status().positions], [1]);
    assert.strictEqual(peak(render(engine, 0.1)), 0, "all the way to the right");
  });

  test("a modulation can change the amount of another one", function (assert) {
    const engine = load((state) => {
      const slot = { aux: 0, isBipolar: false };

      writeValue(state, "Macro", 0, "kParamValue", 100);
      writeModSlot(state, {
        ...{ ...slot, index: 0, source: SOURCES.fixed, amount: 0 },
        ...{ type: "Oscillator", id: 0, name: "kParamPan" },
      });
      writeModSlot(state, {
        ...{ ...slot, index: 1, source: SOURCES.macro, amount: 25 },
        ...{ type: "ModSlot", id: 0, name: "kParamAmount" },
      });
    });

    play(engine, 60);
    render(engine, 0.1);
    // a quarter of the knob from -100% to 100% is 50%
    assert.deepEqual([...engine.status().positions], [1]);
  });

  test("the arpeggiator plays one key after the other", function (assert) {
    const engine = load((state) => {
      writeValue(state, "Arp", 0, "kParamEnabled", 1);
      writeValue(state, "ArpClip", 0, "kParamGate", 50);
    });

    play(engine, 60);
    play(engine, 72);

    const pitches: number[] = [];

    // 1/16 at 120 BPM is 125 ms, and the notes are half as long
    for (let step = 0; step < 4; step++) {
      render(engine, 0.01);
      pitches.push(Math.round(frequency(render(engine, 0.04))));
      render(engine, 0.075);
    }

    assert.true(
      pitches.every((hz, i) => Math.abs(hz - (i % 2 ? 523 : 262)) < 6),
      pitches.join(),
    );
  });

  test("a drawn pattern plays the rows of the chord", function (assert) {
    const engine = load((state) => {
      writeValue(state, "Arp", 0, "kParamEnabled", 1);
      writeValue(state, "ArpClip", 0, "kParamShape", SHAPES.indexOf("Pattern"));

      const pattern = state.ArpClip0 as CborMap;

      // the second key, the first one, and one more than there are, which is an octave higher
      [1, 0, 2].forEach((row, step) => addNote(pattern, row, step * STEP, 0.5));
      setClipLength(pattern, 3 * STEP);
    });

    play(engine, 60);
    play(engine, 64);
    assert.deepEqual(sixteenths(engine, 4), [64, 60, 72, 64]);
  });

  test("a clip plays until its button is pressed again", function (assert) {
    const engine = load((state) => {
      const clip = state.MidiClip2 as CborMap;

      [48, 55].forEach((note, step) => addNote(clip, note, step * STEP, 0.8));
      setClipLength(clip, 2 * STEP);
    });

    engine.handle({ type: "clip", id: 2 });
    assert.deepEqual(sixteenths(engine, 3), [48, 55, 48]);
    assert.true(engine.status().clipPositions[2]! >= 0);

    engine.handle({ type: "clip", id: 2 });
    render(engine, 0.3);
    assert.strictEqual(peak(render(engine, 0.05)), 0);
    assert.strictEqual(engine.status().clipPositions[2], -1);
  });

  test("the scale moves a key to the nearest note", function (assert) {
    // D major has no C, and B is as near as C#
    const engine = load((state) => writeValue(state, "PitchQuantizer", 0, "kParamKey", 3));

    play(engine, 60);
    assert.deepEqual(sixteenths(engine, 1), [59]);

    letGo(engine, 60);
    render(engine, 0.3);
    assert.strictEqual(peak(render(engine, 0.05)), 0, "the key also ends the moved note");
  });

  test("with MPE, each note has its own bend", function (assert) {
    const engine = load((state) => (state.mpePitchBendRange = 24));

    engine.handle({ type: "note-on", note: 60, velocity: 0.8, channel: 2 });
    engine.handle({ type: "expression", channel: 3, axis: "bend", value: 1 });
    assert.deepEqual(sixteenths(engine, 1), [60], "another finger bends");

    engine.handle({ type: "expression", channel: 2, axis: "bend", value: 0.5 });
    assert.deepEqual(sixteenths(engine, 1), [72], "this finger bends");
  });

  test("an LFO follows a drawn path, with an output for each direction", function (assert) {
    const levels = (source: number) => {
      const engine = load((state) => {
        // from the left bottom to the right bottom, and then up
        state.LFO0 = {
          pathData: {
            isOpen: true,
            numPoints: 3,
            xVals: [0, 1, 1],
            yVals: [0, 0, 1],
            curveVals: [0.5, 0.5, 0.5],
          },
          plainParams: { kParamType: "Path", kParamBeatSync: 0, kParamRate: 1 },
        };
        writeModSlot(state, {
          ...{ index: 0, source, aux: 0, amount: 50, isBipolar: false },
          ...{ type: "Oscillator", id: 0, name: "kParamPan" },
        });
      });

      play(engine, 60);

      return [0.25, 0.5].map((seconds) => {
        render(engine, seconds);

        return Math.round((engine.status().positions[0]! - 0.5) * 20) / 10;
      });
    };

    assert.deepEqual(levels(SOURCES.lfo), [0.5, 1], "to the right");
    assert.deepEqual(levels(SOURCES.lfoY), [0, 0.5], "and up");
  });

  test("a modulation moves a point of an LFO", function (assert) {
    const engine = load((state) => {
      const slot = { aux: 0, isBipolar: false, amount: 100 };

      state.LFO0 = {
        curveData: { numPoints: 1, xVals: [0, 1], yVals: [1, 1], curveVals: [0.5] },
        plainParams: "default",
      };
      // the start of a flat line at the bottom, and with it the end
      state.lfoPointModAssignments = [{ busID: 4, lfoID: 0, lfoType: 0, pointID: 0, target: 1 }];
      writeValue(state, "Macro", 0, "kParamValue", 100);
      writeModSlot(state, {
        ...{ ...slot, index: 0, source: SOURCES.macro },
        ...{ type: "LFOPointModBus", id: 4, name: "kParamValue" },
      });
      writeModSlot(state, {
        ...{ ...slot, index: 1, source: SOURCES.lfo },
        ...{ type: "Oscillator", id: 0, name: "kParamPan" },
      });
    });

    play(engine, 60);
    render(engine, 0.1);

    // half of the graph up, from the middle of the knob
    assert.deepEqual([...engine.status().positions], [1, 1]);
  });

  test("a modulation finds its effect by its place", function (assert) {
    const engine = load((state) => {
      addEffect(state, 0, "FXDistortion");
      addEffect(state, 0, "FXEQ");
      writeModSlot(state, {
        ...{ index: 0, source: SOURCES.fixed, aux: 0, amount: 100, isBipolar: false },
        ...{ type: "FXEQ", id: 1, name: "kParamLevelOut" },
      });
    });

    play(engine, 60);
    render(engine, 0.1);
    assert.deepEqual([...engine.status().positions], [1]);
  });

  for (const name of EFFECT_NAMES) {
    test(`${name} makes sound, and never too much`, function (assert) {
      const engine = load((state) => addEffect(state, 0, name));

      play(engine, 48);

      const top = peak(render(engine, 0.4));

      assert.true(top > 0.01, `the peak is ${top}`);
      assert.true(top <= 1, `the peak is ${top}`);
    });
  }

  test("knob positions and values convert both ways", function (assert) {
    for (const [type, specs] of Object.entries(MODULES)) {
      for (const [name, spec] of Object.entries(specs)) {
        const value = fromKnob(spec, 0.37);

        assert.true(
          Math.abs(fromKnob(spec, toKnob(spec, value)) - value) <= Math.abs(value) * 1e-6 + 1e-9,
          `${type} ${name}`,
        );
      }
    }
  });

  /** How loud one frequency is, over one second */
  const levelAt = (samples: Float32Array, hz: number) => {
    let a = 0;
    let b = 0;

    for (let i = 0; i < SAMPLE_RATE; i++) {
      a += samples[i]! * Math.cos((2 * Math.PI * hz * i) / SAMPLE_RATE);
      b += samples[i]! * Math.sin((2 * Math.PI * hz * i) / SAMPLE_RATE);
    }

    return (2 * Math.hypot(a, b)) / SAMPLE_RATE;
  };

  /** Oscillator A as a sine, which a silent oscillator B moves from a fifth above */
  const crossed = (mode: number) =>
    load((state) => {
      writeValue(state, "Oscillator", 1, "kParamEnable", 1);
      writeValue(state, "Oscillator", 1, "kParamVolume", 0);
      writeValue(state, "Oscillator", 1, "kParamPitch", 7);
      writeValue(state, "wsCross", 0, "wsMode", mode);
      writeValue(state, "wsCross", 0, "wsOscB", 100);
    });

  test("one oscillator multiplies another", function (assert) {
    const engine = crossed(2);

    play(engine, 69);

    const sound = render(engine, 1);
    const fifth = 440 * 2 ** (7 / 12);

    assert.true(levelAt(sound, 440) < 0.005, "the tone itself is gone");
    assert.true(levelAt(sound, fifth - 440) > 0.05, "the difference");
    assert.true(levelAt(sound, fifth + 440) > 0.05, "the sum");
  });

  test("one oscillator syncs another", function (assert) {
    const engine = crossed(3);

    play(engine, 69);

    const sound = render(engine, 1);

    assert.true(levelAt(sound, 440) < 0.005);
    assert.true(levelAt(sound, 440 * 2 ** (7 / 12)) > 0.05);
  });

  test("a preset morphs into another one", function (assert) {
    const first = newPreset().state;
    const second = newPreset().state;

    writeValue(second, "Oscillator", 0, "kParamOctave", 1);
    writeValue(first, "VoiceFilter", 0, "kParamEnable", 1);
    writeValue(second, "VoiceFilter", 0, "kParamEnable", 1);
    writeValue(first, "VoiceFilter", 0, "kParamFreq", 1);
    writeValue(second, "VoiceFilter", 0, "kParamFreq", 0.9);
    first.wsMorph0 = { name: "Second", plainParams: {}, state: second };

    const { patch, files, layout } = compile(first);
    const morpher = new Morpher(SAMPLE_RATE);
    const move = (value: number) =>
      morpher.handle({ type: "value", index: layout.at("wsMorph", 0, "wsPosition"), value });
    const listen = () => {
      // the volumes take a moment
      morpher.process(new Float32Array(9600), new Float32Array(9600));

      const left = new Float32Array(SAMPLE_RATE);

      morpher.process(left, new Float32Array(left.length));

      return [levelAt(left, 440), levelAt(left, 880)] as const;
    };

    morpher.handle({ type: "patch", patch, isNew: true });

    for (const file of files) {
      morpher.handle({ type: "sound", id: soundId(file), sound: { kind: "wavetable", wavetable } });
    }

    morpher.handle({ type: "note-on", note: 69, velocity: 0.8 });

    const [low, noHigh] = listen();

    move(100);

    const [noLow, high] = listen();

    move(50);

    const [some, both] = listen();

    assert.true(low > 0.05, "at first there is the first one");
    assert.true(noHigh < 0.005, "and not the second");
    assert.true(noLow < 0.005, "at the end the first one is gone");
    assert.true(high > 0.05, "and there is the second");
    assert.true(Math.min(some, both) > 0.05, "in the middle there are both");
  });
});
