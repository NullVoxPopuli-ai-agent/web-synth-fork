import { module, test } from "qunit";

import { make, riff } from "#presets/recipe.ts";
import { STARTERS } from "#presets/starters.ts";
import { type CborMap, decodeCbor, encodeCbor } from "#serum/cbor.ts";
import { readClip } from "#serum/clips.ts";
import { compile } from "#serum/compile.ts";
import { readSerumFile, writeSerumFile } from "#serum/container.ts";
import {
  addEffect,
  allEffects,
  forSerum,
  hasOnlyDefaultShapes,
  moveEffect,
  newPreset,
  oscillatorFile,
  readModSlots,
  readScale,
  readValue,
  removeEffect,
  setOscillatorFile,
  writeModSlot,
  writeValue,
} from "#serum/document.ts";
import { md5 } from "#serum/md5.ts";
import { SOURCES } from "#synth/patch.ts";
import { SCALES } from "#synth/scales.ts";

module("Unit | Serum files", function () {
  test("md5", function (assert) {
    assert.strictEqual(
      md5(new TextEncoder().encode("The quick brown fox jumps over the lazy dog")),
      "9e107d9d372bb6826bd81d3542a419d6",
    );
  });

  test("only the oscillators that are on count for the default shapes", function (assert) {
    const { state } = newPreset();
    const info = { frames: 2048, channels: 1, sampleRate: 44100 };
    const turn = (id: number, isOn: boolean) =>
      writeValue(state, "Oscillator", id, "kParamEnable", Number(isOn));

    turn(0, true);
    turn(1, false);
    turn(3, false);
    assert.true(hasOnlyDefaultShapes(state));

    setOscillatorFile(state, 1, "Other.wav", info);
    assert.true(hasOnlyDefaultShapes(state), "it is off");
    turn(1, true);
    assert.false(hasOnlyDefaultShapes(state), "another table");
    setOscillatorFile(state, 1, "S2 Tables/Default Shapes.wav", info);
    assert.true(hasOnlyDefaultShapes(state));

    writeValue(state, "Oscillator", 1, "kParamType", 3);
    assert.false(hasOnlyDefaultShapes(state), "a granular one");
    turn(1, false);

    turn(3, true);
    setOscillatorFile(state, 3, "Vinyl.wav", info);
    assert.false(hasOnlyDefaultShapes(state), "a noise from a file");
    writeValue(state, "NoiseOsc", 3, "kParamNoiseType", 1);
    assert.true(hasOnlyDefaultShapes(state), "white noise");
  });

  test("a sketch of a built-in preset is enough to see its shapes", function (assert) {
    const some = STARTERS.filter((_, i) => i % 40 === 0);

    assert.deepEqual(
      some.filter(({ sketch }) => hasOnlyDefaultShapes(sketch().state)).map(({ id }) => id),
      some.filter(({ make }) => hasOnlyDefaultShapes(make().state)).map(({ id }) => id),
    );
  });

  test("CBOR comes back byte for byte, with its number types", function (assert) {
    // {"a": 1, "b": 1.0 (32 bits), "c": 1.0 (64 bits), "d": [-5, "é"]}
    const bytes = Uint8Array.from([
      ...[0xa4, 0x61, 0x61, 0x01, 0x61, 0x62, 0xfa, 0x3f, 0x80, 0x00, 0x00],
      ...[0x61, 0x63, 0xfb, 0x3f, 0xf0, 0, 0, 0, 0, 0, 0],
      ...[0x61, 0x64, 0x82, 0x24, 0x62, 0xc3, 0xa9],
    ]);
    const value = decodeCbor(bytes);

    assert.deepEqual(value, { a: 1, b: 1, c: 1, d: [-5, "é"] });
    assert.deepEqual([...encodeCbor(value)], [...bytes]);
  });

  test("a preset that is written can be read again", function (assert) {
    for (const starter of STARTERS) {
      const file = starter.make();
      const copy = readSerumFile(writeSerumFile(file));

      assert.deepEqual(copy.state, file.state, starter.name);
      assert.strictEqual(copy.header.presetName, starter.name);
    }
  });

  test("other files get a clear error", function (assert) {
    assert.throws(() => readSerumFile(new TextEncoder().encode("CcnK....")), /Serum/);
    assert.throws(() => readSerumFile(new Uint8Array(3)), /Serum/);
  });

  test("the built-in presets use only settings that the synth knows", function (assert) {
    for (const starter of STARTERS) {
      assert.deepEqual(
        compile(starter.make().state).report,
        { settings: [], modulations: [], parts: [] },
        starter.name,
      );
    }
  });

  test("each built-in preset has its own name, and can be exported to Serum", function (assert) {
    assert.strictEqual(new Set(STARTERS.map(({ name }) => name)).size, STARTERS.length);

    for (const starter of STARTERS) {
      // `forSerum` changes the state that it gets
      assert.deepEqual(forSerum(starter.make().state), starter.make().state, starter.name);
    }
  });

  test("a riff of a built-in preset gives each step its own pitch", function (assert) {
    const { state } = make({
      name: "Riff",
      tags: [],
      settings: {},
      pattern: riff("0 -2! . 12 _ 1? 7"),
    });
    const { notes, end } = readClip(state.ArpClip0);

    assert.deepEqual(
      notes.map(({ start, length, semitones }) => [start, length, semitones]),
      [
        [0, 0.25, 0],
        [0.25, 0.25, -2],
        [0.75, 0.5, 12],
        [1.25, 0.25, 1],
        [1.5, 0.25, 7],
      ],
    );
    assert.strictEqual(end, 1.75, "a pattern can have any number of steps");
  });

  test("a step can have a chord, a roll, a chance and a jump", function (assert) {
    const { state } = make({
      name: "Steps",
      tags: [],
      settings: { "ArpClip 0": { kParamGate: 50 } },
      pattern: riff("0+31! 7x2%40 -14^ 3^"),
      variations: [riff("1"), { kParamShape: "Down" }],
      scale: ["Minor", 10],
    });

    assert.deepEqual(
      readClip(state.ArpClip0).notes.map((note) => [
        note.start,
        note.length,
        note.octaveChance * note.octaves * 12 + note.semitoneChance * note.semitones,
        note.chance,
        note.octaveChance,
      ]),
      [
        [0, 0.25, 0, 1, 0],
        [0, 0.25, 31, 1, 1],
        [0.25, 0.125, 7, 0.4, 0],
        [0.375, 0.125, 7, 0.4, 0],
        [0.5, 0.25, -14, 1, 1],
        [0.75, 0.25, 9, 1, 0.5],
      ],
    );
    assert.deepEqual((state.ArpClip1 as CborMap).plainParams, {
      kParamGate: 50,
      kParamShape: "Pattern",
    });
    assert.deepEqual((state.ArpClip2 as CborMap).plainParams, {
      kParamGate: 50,
      kParamShape: "Down",
    });
    assert.deepEqual(readScale(state), SCALES.Minor);
    assert.throws(() => riff("0 oops"), /"oops" is not a step/);
  });

  test("the other arpeggios are in the list of arpeggios too", function (assert) {
    const folders = (name: string) => {
      const { folder, alsoIn } = STARTERS.find((starter) => starter.name === name)!;

      return [folder, alsoIn];
    };

    assert.deepEqual(folders("Four Clocks"), ["Arps", undefined]);
    assert.deepEqual(folders("Slay Machine"), ["Argent metal", "Arps"]);
    assert.deepEqual(folders("Hell Engine"), ["Argent metal", undefined]);
  });

  test("a default value is left out, like Serum does", function (assert) {
    const { state } = newPreset();

    writeValue(state, "VoiceFilter", 0, "kParamReso", 40);
    assert.deepEqual(state.VoiceFilter0, { plainParams: { kParamReso: 40 } });

    writeValue(state, "VoiceFilter", 0, "kParamReso", 10);
    assert.deepEqual(state.VoiceFilter0, { plainParams: "default" });
  });

  test("the report names what the synth does not know, and it stays in the file", function (assert) {
    const { state } = newPreset();

    state.VoiceFilter0 = { plainParams: { kParamType: "FutureFilter", kParamNew: 1 } };
    state.ModSlot0 = {
      source: [61, 0],
      destModuleTypeString: "Oscillator",
      destModuleID: 0,
      destModuleParamName: "kParamPan",
      plainParams: { kParamAmount: 50 },
    };
    state.MidiClip0 = {
      clip: { notes: [{ noteNum: 60, expressionEvents: [{ timeStamps: [0], values: [1] }] }] },
      plainParams: "default",
    };

    const before = encodeCbor(state);
    const { report } = compile(state);

    assert.deepEqual(report.settings, ['Filter 1: Type "FutureFilter"', "Filter 1: New"]);
    assert.deepEqual(report.modulations, ["Source 61 to Osc A Pan"]);
    assert.deepEqual(report.parts, ["Bends and fades of single notes inside of clips"]);
    assert.deepEqual(encodeCbor(state), before);
  });

  test("a modulation stays on its effect when the effects change", function (assert) {
    const { state } = newPreset();
    const target = { type: "FXDelay", name: "kParamWet", aux: 0, amount: 30, isBipolar: false };

    addEffect(state, 0, "FXDelay");
    addEffect(state, 0, "FXDelay");
    writeModSlot(state, { ...target, index: 0, source: SOURCES.macro, id: 1 });
    writeModSlot(state, { ...target, index: 1, source: SOURCES.lfo, id: 0 });

    const [first, second] = allEffects(state).map(({ item }) => item);

    moveEffect(state, 0, second!, -1);
    assert.deepEqual(
      readModSlots(state).map(({ id }) => id),
      [0, 1],
    );

    removeEffect(state, 0, first!);
    assert.deepEqual(
      readModSlots(state).map(({ source, id }) => [source, id]),
      [[SOURCES.macro, 0]],
    );
  });

  test("wavetables and instruments are found under the names that Serum uses", function (assert) {
    const { state } = newPreset();
    const osc = state.Oscillator0 as Record<string, CborMap>;

    writeValue(state, "Oscillator", 0, "kParamType", 2);
    osc.SampleOsc0!.samplePathRelative = "Factory/One.flac";
    assert.deepEqual(oscillatorFile(state, 0), { kind: "sample", path: "Factory/One.flac" });

    writeValue(state, "Oscillator", 0, "kParamType", 1);
    osc.MultiSampleOsc0!.sfzPathRelative = "Factory/Keys/Piano.sfz";
    assert.strictEqual(oscillatorFile(state, 0)?.path, "Factory/Keys/Piano.sfz");

    writeValue(state, "Oscillator", 0, "kParamType", 0);
    osc.WTOsc0!.embeddedWTData = Array.from({ length: 2048 }, (_, i) => i / 2048);
    assert.strictEqual(oscillatorFile(state, 0)?.samples?.length, 2048);

    setOscillatorFile(state, 0, "Own.wav", { frames: 2048, channels: 1, sampleRate: 44100 });
    assert.deepEqual(oscillatorFile(state, 0), { kind: "wavetable", path: "Own.wav" });
  });

  test("an export has nothing that only this app knows", function (assert) {
    const { state } = newPreset();

    // from before this app played Serum's own arpeggiator
    state.wsArp0 = { plainParams: { kParamEnable: 1 } };
    state.RoutingSlot0 = { plainParams: { wsFilterBalance: 50 } };
    writeValue(state, "Oscillator", 0, "kParamLoopMode", 1);
    writeValue(state, "Oscillator", 0, "kParamVolume", 0.5);
    forSerum(state);

    assert.false("wsArp0" in state);
    assert.deepEqual(state.RoutingSlot0, { plainParams: {} });
    assert.strictEqual(readValue(state, "Oscillator", 0, "kParamLoopMode"), 0);
    assert.strictEqual(readValue(state, "Oscillator", 0, "kParamVolume"), 0.5);
  });
});
