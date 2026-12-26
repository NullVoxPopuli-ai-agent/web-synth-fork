import { settled } from "@ember/test-helpers";

interface FakeInput {
  name: string;
  state: "connected";
  onmidimessage: ((event: { data: Uint8Array }) => void) | null;
}

export type SendMidi = (...data: number[]) => Promise<void>;

/** Plugs in a MIDI controller that the test plays */
export function setupController(hooks: NestedHooks): SendMidi {
  let input: FakeInput;

  hooks.beforeEach(function () {
    input = { name: "Test Controller", state: "connected", onmidimessage: null };

    const access = Object.assign(new EventTarget(), { inputs: new Map([["1", input]]) });

    Object.defineProperty(navigator, "requestMIDIAccess", {
      configurable: true,
      value: () => Promise.resolve(access),
    });
  });

  hooks.afterEach(function () {
    // the real one is on the prototype
    Reflect.deleteProperty(navigator, "requestMIDIAccess");
  });

  return async (...data) => {
    input.onmidimessage?.({ data: Uint8Array.from(data) });
    await settled();
  };
}
