import { module, test } from "qunit";

import { STARTERS } from "#presets/starters.ts";
import { decodeCbor, encodeCbor } from "#serum/cbor.ts";
import { compile } from "#serum/compile.ts";
import { readSerumFile, writeSerumFile } from "#serum/container.ts";
import {
  addEffect,
  allEffects,
  forSerum,
  moveEffect,
  newPreset,
  readModSlots,
  readValue,
  removeEffect,
  writeModSlot,
  writeValue,
} from "#serum/document.ts";
import { md5 } from "#serum/md5.ts";
import { SOURCES } from "#synth/patch.ts";

module("Unit | Serum files", function () {
  test("md5", function (assert) {
    assert.strictEqual(
      md5(new TextEncoder().encode("The quick brown fox jumps over the lazy dog")),
      "9e107d9d372bb6826bd81d3542a419d6",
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
      source: [41, 0],
      destModuleTypeString: "Oscillator",
      destModuleID: 0,
      destModuleParamName: "kParamPan",
      plainParams: { kParamAmount: 50 },
    };
    state.ArpClip0 = { clip: { notes: [1] }, plainParams: "default" };

    const before = encodeCbor(state);
    const { report } = compile(state);

    assert.deepEqual(report.settings, ['Filter 1: Type "FutureFilter"', "Filter 1: New"]);
    assert.deepEqual(report.modulations, ["Source 41 to Osc A Pan"]);
    assert.deepEqual(report.parts, ["Serum's arpeggiator patterns"]);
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

  test("an export has nothing that only this app knows", function (assert) {
    const { state } = newPreset();

    writeValue(state, "wsArp", 0, "kParamEnable", 1);
    writeValue(state, "RoutingSlot", 0, "wsFilterBalance", 50);
    writeValue(state, "Oscillator", 0, "kParamLoopMode", 1);
    writeValue(state, "Oscillator", 0, "kParamVolume", 0.5);
    forSerum(state);

    assert.false("wsArp0" in state);
    assert.deepEqual(state.RoutingSlot0, { plainParams: {} });
    assert.strictEqual(readValue(state, "Oscillator", 0, "kParamLoopMode"), 0);
    assert.strictEqual(readValue(state, "Oscillator", 0, "kParamVolume"), 0.5);
  });
});
