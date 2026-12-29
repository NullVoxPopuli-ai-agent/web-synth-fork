import {
  click,
  fillIn,
  find,
  findAll,
  settled,
  triggerEvent,
  visit,
  waitUntil,
} from "@ember/test-helpers";
import { module, test } from "qunit";
import { setupApplicationTest } from "ember-qunit";

import { fromLink, toLink } from "#files/share.ts";
import { storage } from "#files/storage.ts";
import { type CborMap } from "#serum/cbor.ts";
import { readSerumFile, writeSerumFile } from "#serum/container.ts";
import {
  addEffect,
  newPreset,
  oscillatorFile,
  readValue,
  writeModSlot,
  writeValue,
} from "#serum/document.ts";
import { SHAPES } from "#synth/params.ts";
import { SOURCES } from "#synth/patch.ts";
import { sine, wavBytes } from "#test-helpers/audio.ts";
import { setupController } from "#test-helpers/midi.ts";

const TABLE = "Analog/Test Table.wav";

/** A preset like one from Serum, with a wavetable from the user's folder */
function presetFile(name = "My Bass") {
  const file = newPreset(name);

  writeValue(file.state, "VoiceFilter", 0, "kParamEnable", 1);
  writeValue(file.state, "VoiceFilter", 0, "kParamReso", 42);
  addEffect(file.state, 0, "FXReverb");
  Object.assign((file.state.Oscillator0 as Record<string, object>).WTOsc0!, {
    relativePathToWT: `/${TABLE}`,
  });
  // something that this app knows nothing about
  file.state.FutureModule0 = { plainParams: { kParamSecret: 7 } };

  return file;
}

async function choose(selector: string, files: File[]) {
  const input = find(selector) as HTMLInputElement;
  const data = new DataTransfer();

  for (const file of files) data.items.add(file);
  input.files = data.files;
  await triggerEvent(input, "change");
}

const chooseFolder = (files: [path: string, bytes: Uint8Array<ArrayBuffer>][]) =>
  choose(
    "[data-test-folder]",
    files.map(([name, bytes]) => new File([bytes], name)),
  );

const presetNames = () =>
  findAll("ul[aria-label=Presets] strong").map(({ textContent }) => textContent.trim());

const openList = () => click("[data-test-preset]");

/** A folder in the browser's own file system, which works like one on the disk */
async function makeFolder(files: Record<string, Uint8Array<ArrayBuffer>>) {
  const root = await navigator.storage.getDirectory();
  const folder = await root.getDirectoryHandle("Serum 2 Presets", { create: true });

  for (const [path, bytes] of Object.entries(files)) {
    const parts = path.split("/");
    const name = parts.pop()!;
    let parent = folder;

    for (const part of parts) parent = await parent.getDirectoryHandle(part, { create: true });

    const stream = await (await parent.getFileHandle(name, { create: true })).createWritable();

    await stream.write(bytes);
    await stream.close();
  }

  return folder;
}

module("Application | synth", function (hooks) {
  setupApplicationTest(hooks);

  const send = setupController(hooks);
  let downloads: Blob[] = [];
  // eslint-disable-next-line @typescript-eslint/unbound-method -- it is only put back
  const original = URL.createObjectURL;

  const clear = async () => {
    localStorage.clear();
    await storage.presets.clear();
    await storage.files.clear();
    await storage.folder.clear();
  };

  hooks.beforeEach(async function () {
    downloads = [];
    // nobody is there to use the dialogs of the browser
    Object.assign(window, { showDirectoryPicker: undefined, showSaveFilePicker: undefined });

    URL.createObjectURL = (blob: Blob) => {
      downloads.push(blob);

      return "data:,";
    };

    await clear();
  });

  hooks.afterEach(async function () {
    URL.createObjectURL = original;
    await clear();
  });

  const exported = async () => {
    await click("[data-test-export]");

    return readSerumFile(new Uint8Array(await downloads.at(-1)!.arrayBuffer()));
  };

  test("the arpeggios have a folder, with the ones from other folders", async function (assert) {
    await visit("/");
    await openList();

    const folder = findAll("[aria-label='Folders'] button").find((button) =>
      button.textContent.includes("Arps"),
    )!;

    await click(folder);

    const names = presetNames();

    assert.true(names.includes("Four Clocks"));
    assert.true(names.includes("Slay Machine"), "it is in Argent metal too");
    assert.false(names.includes("Hell Engine"));
    assert.strictEqual(Number(folder.querySelector("span")?.textContent), names.length);
  });

  test("a Serum 2 preset can be uploaded, and the export is the same", async function (assert) {
    const original = presetFile();

    await visit("/");
    await openList();
    await choose("input[accept*=SerumPreset]", [
      new File([writeSerumFile(original)], "My Bass.SerumPreset"),
    ]);
    await waitUntil(() => presetNames().includes("My Bass"));
    await waitUntil(() => find("[data-test-preset] strong")?.textContent === "My Bass");

    assert.dom("[aria-label='Filter 1'] [aria-label=Res]").hasAttribute("aria-valuenow", "42");
    assert.deepEqual((await exported()).state, original.state);
  });

  test("the Serum folder brings the missing wavetable", async function (assert) {
    await visit("/");
    await openList();
    await choose("input[accept*=SerumPreset]", [
      new File([writeSerumFile(presetFile())], "My Bass.SerumPreset"),
    ]);
    await waitUntil(() => find("[data-test-report]"));
    assert.dom("[data-test-report]").hasText("1 sound file is missing");

    // the button is also right where the message is
    await click("[data-test-report]");
    assert.dom("dialog[open] [data-test-folder]").exists();
    await click("dialog[open] [aria-label=Close]");

    await chooseFolder([["Test Table.wav", wavBytes(sine(2048 * 3, 3))]]);
    await waitUntil(() => !find("[data-test-report]"));
    assert.dom("[data-test-frames]").hasText("3 frames");
  });

  test("presets and sounds are read from the folder on the disk", async function (assert) {
    const original = presetFile();
    const folder = await makeFolder({
      "Presets/User/My Bass.SerumPreset": writeSerumFile(original),
      [`Tables/${TABLE}`]: wavBytes(sine(2048 * 3, 3)),
    });

    Object.assign(window, { showDirectoryPicker: () => Promise.resolve(folder) });

    await visit("/");
    await openList();
    await click("[data-test-open-folder]");
    await waitUntil(() => presetNames().includes("My Bass"));
    assert.dom("[data-test-folder-name]").includesText("Serum 2 Presets");

    await click(
      findAll("ul[aria-label=Presets] button").find((b) => /My Bass/.test(b.textContent))!,
    );
    await waitUntil(() => /^\s*3\s+frames/.test(find("[data-test-frames]")?.textContent ?? ""));
    assert.dom("[data-test-preset] strong").hasText("My Bass");
    assert.dom("[data-test-report]").doesNotExist();
    assert.deepEqual((await exported()).state, original.state);

    assert.deepEqual(await storage.presets.all(), [], "no copy of the preset");
    assert.deepEqual(await storage.files.paths(), [], "no copy of the sound");
    assert.true((await storage.folder.get()) instanceof FileSystemDirectoryHandle);
  });

  test("the folder and its last preset open again on the next visit", async function (assert) {
    await storage.folder.put(
      await makeFolder({ "Presets/User/My Bass.SerumPreset": writeSerumFile(presetFile()) }),
    );
    localStorage.setItem("web-synth:open", "disk:Serum 2 Presets/Presets/User/My Bass.SerumPreset");

    await visit("/");
    await waitUntil(() => find("[data-test-preset] strong")?.textContent === "My Bass");
    assert.dom("[data-test-unlock]").doesNotExist();
  });

  test("a copy of a file in the folder is only shown when it was changed", async function (assert) {
    const original = presetFile();
    const bytes = writeSerumFile(original);
    const copy = { author: "", folder: "User", tags: [], addedAt: 1 };

    await storage.presets.put({ ...copy, id: "same", name: "Same", bytes });
    await storage.presets.put({
      ...copy,
      id: "changed",
      name: "Changed",
      bytes: writeSerumFile({ ...original, state: { ...original.state, Extra: 1 } }),
    });
    await storage.folder.put(await makeFolder({ "Presets/User/My Bass.SerumPreset": bytes }));

    await visit("/");
    await openList();
    await waitUntil(() => presetNames().includes("My Bass"));
    assert.true(presetNames().includes("Changed"));
    assert.false(presetNames().includes("Same"));
  });

  test("a folder that the browser locked opens after a click", async function (assert) {
    const folder = await makeFolder({
      "Presets/User/My Bass.SerumPreset": writeSerumFile(presetFile()),
    });

    const { get } = storage.folder;

    // a real one says this after the browser was closed
    storage.folder.get = () =>
      Promise.resolve(
        Object.assign(folder, {
          queryPermission: () => Promise.resolve("prompt" as const),
          requestPermission: () => Promise.resolve("granted" as const),
        }),
      );

    try {
      await visit("/");
      await waitUntil(() => find("[data-test-unlock]"));
      await click("[data-test-unlock]");
      await openList();
      await waitUntil(() => presetNames().includes("My Bass"));
      assert.dom("[data-test-unlock]").doesNotExist();
    } finally {
      storage.folder.get = get;
    }
  });

  test("a sound opens from its link", async function (assert) {
    localStorage.clear();
    await visit("/");

    const before = window.location.href;
    const original = presetFile("Shared Bass");

    original.state.wsMorph0 = { name: "Other", plainParams: {}, state: newPreset().state };

    const link = await toLink(original, "");

    assert.true(link!.length < 2000, `it is short: ${link!.length}`);
    assert.deepEqual((await fromLink(link!)).state, original.state, "nothing is lost");

    try {
      window.location.hash = link!;
      await waitUntil(() => /Shared Bass/.test(find("[data-test-preset]")!.textContent));
      await click("[aria-label='Next preset']");
      assert.strictEqual(window.location.hash, "", "another preset ends it");

      window.location.hash = `${link!.slice(0, 200)}`;
      await waitUntil(() => find("[data-test-problem]"));
      assert.dom("[data-test-problem]").hasText("The link is not complete. Ask for it again.");
    } finally {
      window.history.replaceState(window.history.state, "", before);
    }
  });

  test("the page can start with the link of a sound", async function (assert) {
    const before = window.location.href;

    localStorage.setItem("web-synth:open", "starter:Sub Bass");

    try {
      window.history.replaceState(null, "", await toLink(presetFile("Shared Bass"), ""));
      await visit("/");
      assert.dom("[data-test-preset] strong").hasText("Shared Bass");
    } finally {
      window.history.replaceState(null, "", before);
    }
  });

  test("there is no export while a preset uses what Serum does not have", async function (assert) {
    await visit("/");
    await click(findAll("nav button")[3]!);

    const before = find("[data-test-preset] strong")!.textContent;

    await fillIn("[aria-label='Search the preset to morph into']", "FM Bell");
    await click("[aria-label='Presets to morph into'] button");
    await waitUntil(() => find("[data-test-morph]"));
    assert.dom("[data-test-morph]").hasText("FM Bell");
    assert.dom("[data-test-export]").includesText("Morph into FM Bell");
    await click("[data-test-export]");
    assert.strictEqual(downloads.length, 0);

    const button = (text: string) =>
      findAll("[aria-label=Morph] button").find((other) => other.textContent.includes(text))!;

    await click(button("Swap"));
    assert.dom("[data-test-preset] strong").includesText("FM Bell");
    assert.dom("[data-test-morph]").hasText(before);

    await click(button("Remove"));
    await triggerEvent("[aria-label='Osc B']", "keydown", { key: "PageUp" });
    assert.dom("[data-test-export]").includesText("Osc B into Osc A");
    await triggerEvent("[aria-label='Osc B']", "keydown", { key: "PageDown" });

    const { state } = await exported();

    assert.deepEqual(
      Object.keys(state).filter((key) => key.startsWith("ws")),
      [],
    );
  });

  test("a change is in the export, and Save keeps it", async function (assert) {
    await visit("/");

    const knob = "[aria-label='Filter 1'] [aria-label=Res]";

    await triggerEvent(knob, "keydown", { key: "End" });
    assert.dom(knob).hasAttribute("aria-valuenow", "100");
    assert.strictEqual(readValue((await exported()).state, "VoiceFilter", 0, "kParamReso"), 100);

    await click("[data-test-save]");
    await fillIn("[name=name]", "Mine");
    await triggerEvent("#save-preset", "submit");
    await waitUntil(() => find("[data-test-preset] strong")?.textContent === "Mine");
    await openList();
    assert.true(presetNames().includes("Mine"));

    const [stored] = await storage.presets.all();

    assert.strictEqual(
      readValue(readSerumFile(stored!.bytes).state, "VoiceFilter", 0, "kParamReso"),
      100,
    );
  });

  test("a MIDI controller plays the synth", async function (assert) {
    await visit("/");
    assert.dom("[data-test-midi]").hasText("Test Controller");

    await send(0x90, 60, 100);
    assert.dom("[data-note='60']").hasAttribute("data-held");
    await waitUntil(() => find("[data-test-voices]")?.textContent.startsWith("1"), {
      timeout: 5000,
    });

    await send(0x80, 60, 0);
    assert.dom("[data-note='60']").doesNotHaveAttribute("data-held");

    await send(0x90, 21, 100);
    assert.dom("[data-test-below]").includesText("A0");
    await send(0x80, 21, 0);
    assert.dom("[data-test-below]").doesNotExist();

    await send(0xb0, 1, 127);
    assert.dom("[data-test-mod]").hasValue("1");
  });

  test("a controller with a channel for each finger is used as MPE", async function (assert) {
    await visit("/");
    await send(0x91, 60, 100);
    assert.dom("[data-test-midi]").hasText("Test Controller");
    await send(0x92, 64, 100);
    assert.dom("[data-test-midi]").hasText("Test Controller (MPE)");
    await send(0x81, 60, 0);
    await send(0x82, 64, 0);
  });

  test("a pattern for the arpeggiator can be drawn", async function (assert) {
    await visit("/");
    await click("[data-test-sequence]");
    await fillIn("[aria-label=Arpeggiator] [aria-label=Shape]", String(SHAPES.indexOf("Pattern")));

    const grid = find("[aria-label='Pattern of the arpeggiator']")!;
    const { left, bottom, width } = grid.getBoundingClientRect();
    // the page is smaller in a test. In front of the 16 steps is the number of the row.
    const scale = width / Number(grid.getAttribute("width"));
    const at = { clientX: left + (34 + 30) * scale, clientY: bottom - 2, pointerId: 1 };

    // a made up pointer cannot be captured
    grid.setPointerCapture = () => {};

    await triggerEvent(grid, "pointerdown", at);
    await triggerEvent(grid, "pointerup", at);
    assert.dom("[data-test-note]").exists({ count: 1 });

    const { state } = await exported();
    const { notes } = (state.ArpClip0 as Record<string, CborMap>).clip!;

    assert.deepEqual(
      (notes as CborMap[]).map(({ noteNum, timeStamp }) => [noteNum, timeStamp]),
      [[0, 0.25]],
    );

    await triggerEvent(grid, "pointerdown", at);
    assert.dom("[data-test-note]").doesNotExist();
  });

  test("the graphs show the sound, also when it loads after they are there", async function (assert) {
    await visit("/");

    const canvas = find("[aria-label='Osc A'] canvas") as HTMLCanvasElement;
    const isDrawn = () =>
      canvas.width * canvas.height > 0 &&
      canvas
        .getContext("2d")!
        .getImageData(0, 0, canvas.width, canvas.height)
        .data.some((value) => value > 0);

    await waitUntil(isDrawn, { timeout: 5000 });
    assert.true(isDrawn());
  });

  test("effects and modulations can be added and removed", async function (assert) {
    await visit("/");
    await openList();
    await click(findAll("ul[aria-label=Presets] button")[0]!);

    // the effects are beside the oscillators
    assert.dom("[aria-label='Osc A']").exists();
    await click(findAll("button").find((b) => b.textContent.trim() === "Add")!);
    await click(findAll("[role=menuitem]").find((b) => b.textContent.trim() === "Chorus")!);
    assert.dom("[aria-label='Remove Chorus 1']").exists();

    await click(findAll("nav button")[1]!);
    await click(findAll("button").find((b) => b.textContent.trim() === "Add a row")!);
    await fillIn(
      "[aria-label='Goes to']",
      (find("[label^=Chorus] option") as HTMLOptionElement).value,
    );
    assert.dom("tbody tr").exists({ count: 1 });

    await click("[aria-label='Remove Chorus 1']");
    assert.dom("tbody").containsText("Nothing is modulated");
  });

  test("cables show the bindings of what the pointer is on", async function (assert) {
    const file = presetFile();
    const connect = (index: number, source: number, type: string, name: string, id = 0) =>
      writeModSlot(file.state, {
        ...{ index, source, type, name, id },
        ...{ aux: 0, amount: 50, isBipolar: false },
      });

    // LFO 6 is not open, so its rate is not on the page
    connect(0, SOURCES.env, "Env", "kParamDecay");
    connect(1, SOURCES.lfo, "Env", "kParamDecay");
    connect(2, SOURCES.lfoY, "Env", "kParamHold");
    connect(3, SOURCES.lfo, "LFO", "kParamRate", 5);

    // the page of the tests cuts off most of the app, and cables only go to what shows
    const container = document.querySelector("#ember-testing-container")!;

    container.classList.add("ember-testing-container-full-screen");

    try {
      await visit("/");
      await openList();
      await choose("input[accept*=SerumPreset]", [
        new File([writeSerumFile(file)], "My Bass.SerumPreset"),
      ]);
      await waitUntil(() => /My Bass/.test(find("[data-test-preset]")!.textContent));

      if (find("dialog[open]")) await click("dialog[open] [aria-label=Close]");

      const cables = async (selector: string, count: number) => {
        await triggerEvent(selector, "pointerover");
        await waitUntil(() => findAll("[data-test-cable]").length === count);
        assert.dom("[data-test-cable]").exists({ count });
      };

      find("[aria-label=Envelopes]")!.scrollIntoView();
      await cables("[aria-label=Envelopes] [aria-label=Decay]", 2);
      await cables("[aria-label=Envelopes] [aria-label=Sustain]", 0);
      await cables("[aria-label='LFO 1']", 2);
      await cables(`[data-source="${SOURCES.env}"]`, 1);
      await cables("[aria-label='LFO 2']", 0);
    } finally {
      container.classList.remove("ember-testing-container-full-screen");
    }
  });

  test("scopes show the places that are chosen, and close again", async function (assert) {
    const place = (label: string) =>
      findAll("[aria-label='Places to show'] button").find((b) => b.textContent.trim() === label)!;
    const levelOf = (label: string) => find(`[data-test-scope='${label}'] span`)!.textContent;

    await visit("/");
    assert.dom("[data-test-scope]").doesNotExist();

    await click("[data-test-scopes]");
    assert.dom("[data-test-scope]").exists({ count: 1 });
    assert.dom("[data-test-scope=Output]").exists();

    await click(place("Osc A"));
    await send(0x90, 60, 100);
    await waitUntil(() => /dB/.test(levelOf("Osc A")) && /dB/.test(levelOf("Output")), {
      timeout: 5000,
    });
    await send(0x80, 60, 0);
    assert.dom("[data-test-scope]").exists({ count: 2 });

    await click("[data-test-scopes]");
    assert.dom("[data-test-scope]").doesNotExist();
    assert.dom("[aria-label='Effect rack']").exists("the effects are still there");

    await click("[data-test-scopes]");
    assert.dom("[data-test-scope]").exists({ count: 2 }, "the choice stays");
  });

  test("the keyboard is a tile, and no tile has a title bar", async function (assert) {
    localStorage.setItem("web-synth:open-tiles", '["scopes", "presets"]');
    await visit("/");

    for (const name of ["Editor", "Effects", "Keyboard", "Scopes", "Presets"]) {
      assert.dom(`section[data-tiled][aria-label=${name}]`).exists();
    }

    assert.dom("section[aria-label=Keyboard] [data-note]").exists();
    assert.dom("section[data-tiled] .nvp__window__title-bar").doesNotExist();
  });

  test("the places and sizes of the tiles stay after a reload", async function (assert) {
    const key = "web-synth:layout:editor+effects+keyboard";
    // the keyboard is above the others
    const saved = {
      orientation: "vertical",
      sizes: [30, 70],
      first: 2,
      second: { orientation: "horizontal", sizes: [60, 40], first: 0, second: 1 },
    };

    localStorage.setItem(key, JSON.stringify(saved));
    await visit("/");

    const top = (name: string) =>
      find(`section[data-tiled][aria-label=${name}]`)!.getBoundingClientRect().top;

    assert.true(top("Keyboard") < top("Editor"), "the keyboard is where it was");

    await click("[data-test-scopes]");
    assert.true(top("Keyboard") < top("Editor"), "another tile does not move it");

    const layout = localStorage.getItem("web-synth:layout:editor+effects+keyboard+scopes")!;

    assert.strictEqual((JSON.parse(layout) as typeof saved).first, 2, "the app saves the new list");
  });

  test("the arpeggiator and the clips have a tile that the app remembers", async function (assert) {
    await visit("/");
    assert.dom("[aria-label=Arpeggiator]").doesNotExist();

    await click("[data-test-sequence]");
    assert.dom("section[data-tiled] [aria-label=Arpeggiator]").exists();
    assert.dom("section[data-tiled] [aria-label=Clips]").exists();
    assert.dom("[aria-label=Envelopes]").exists("the editor is still there");
    assert.dom("[aria-label='Effect rack']").exists("the effects are still there");
    assert.deepEqual(JSON.parse(localStorage.getItem("web-synth:open-tiles")!), ["sequence"]);

    await click("[data-test-sequence]");
    assert.dom("[aria-label=Arpeggiator]").doesNotExist();
    assert.deepEqual(JSON.parse(localStorage.getItem("web-synth:open-tiles")!), []);
  });

  test("the list can have only presets with the default shapes", async function (assert) {
    const plain = newPreset("Plain");
    const stored = { author: "", folder: "User", tags: [], addedAt: 1 };

    await storage.presets.put({ ...stored, id: "a", name: "Plain", bytes: writeSerumFile(plain) });
    await storage.folder.put(
      await makeFolder({
        "Presets/User/My Bass.SerumPreset": writeSerumFile(presetFile()),
        "Presets/User/On disk.SerumPreset": writeSerumFile(newPreset("On disk")),
      }),
    );

    await visit("/");
    await openList();
    await waitUntil(() => presetNames().includes("My Bass"));

    const all = presetNames().length;

    await click("[data-test-default-shapes]");
    await waitUntil(() => presetNames().includes("On disk"), { timeout: 10_000 });
    assert.true(presetNames().includes("Plain"));
    assert.true(presetNames().includes("Init"));
    assert.false(presetNames().includes("My Bass"));
    assert.true(presetNames().length < all);

    await click("[data-test-default-shapes]");
    assert.strictEqual(presetNames().length, all);
  });

  test("the presets have a tile that the app remembers", async function (assert) {
    await visit("/");
    assert.dom("ul[aria-label=Presets]").doesNotExist();

    await openList();
    assert.dom("ul[aria-label=Presets]").exists();
    assert.dom("dialog[open]").doesNotExist();
    assert.dom("[data-test-preset]").hasAria("expanded", "true");
    assert.dom("[aria-label='Effect rack']").exists("the effects are still there");
    assert.deepEqual(JSON.parse(localStorage.getItem("web-synth:open-tiles")!), ["presets"]);

    await openList();
    assert.dom("ul[aria-label=Presets]").doesNotExist();
    assert.dom("[data-test-preset]").hasAria("expanded", "false");
    assert.deepEqual(JSON.parse(localStorage.getItem("web-synth:open-tiles")!), []);
  });

  test("the presets open in a dialog on a small screen", async function (assert) {
    // eslint-disable-next-line @typescript-eslint/unbound-method -- it is only put back
    const { matchMedia } = window;
    const screen = Object.assign(new EventTarget(), { matches: false });
    const resize = async (matches: boolean) => {
      screen.dispatchEvent(new MediaQueryListEvent("change", { matches }));
      await settled();
    };

    window.matchMedia = (query) =>
      query.includes("width")
        ? (screen as unknown as MediaQueryList)
        : matchMedia.call(window, query);
    // the tile was open on a large screen
    localStorage.setItem("web-synth:open-tiles", '["presets"]');

    try {
      await visit("/");
      assert.dom("ul[aria-label=Presets]").doesNotExist();

      await openList();
      assert.dom("dialog[open] ul[aria-label=Presets]").exists();
      await click("dialog[open] [aria-label=Close]");
      assert.dom("ul[aria-label=Presets]").doesNotExist();

      await resize(true);
      assert.dom("ul[aria-label=Presets]").exists("the tile is back");

      await resize(false);
      assert.dom("ul[aria-label=Presets]").doesNotExist();
    } finally {
      window.matchMedia = matchMedia;
    }
  });

  test("a built-in preset shows its wave, and has it in the export", async function (assert) {
    localStorage.setItem("web-synth:open", "starter:Big Dark Crash");
    await visit("/");
    await waitUntil(() => /^\s*56\s+frames/.test(find("[data-test-frames]")?.textContent ?? ""));
    await click("[data-test-export]");
    await waitUntil(() => downloads.length > 0);

    const { state } = readSerumFile(new Uint8Array(await downloads[0]!.arrayBuffer()));

    assert.strictEqual(oscillatorFile(state, 0)?.samples?.length, 56 * 2048);
  });

  test("the file of an oscillator can be changed", async function (assert) {
    await visit("/");
    await choose("[aria-label='Osc A'] input[type=file]", [
      new File([wavBytes(sine(4096, 2))], "Own.wav"),
    ]);
    await waitUntil(() => /^\s*2\s+frames/.test(find("[data-test-frames]")?.textContent ?? ""));
    assert.strictEqual(oscillatorFile((await exported()).state, 0)?.path, "Own.wav");
  });
});
