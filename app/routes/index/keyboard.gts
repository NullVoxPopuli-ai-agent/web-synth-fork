import Component from "@glimmer/component";
import { tracked } from "@glimmer/tracking";
import { registerDestructor } from "@ember/destroyable";
import { service } from "@ember/service";
import { trustHTML } from "@ember/template";

import { noteName } from "#utils/labels.ts";

import type Owner from "@ember/owner";
import type SynthService from "#services/synth.ts";

const LOWEST = 24;
const HIGHEST = 108;
const BLACK = new Set([1, 3, 6, 8, 10]);

interface Key {
  note: number;
  isBlack: boolean;
  style: ReturnType<typeof trustHTML>;
  name: string;
}

const isWhite = (note: number) => !BLACK.has(note % 12);
const NOTES = Array.from({ length: HIGHEST - LOWEST + 1 }, (_, i) => LOWEST + i);
const WHITE_COUNT = NOTES.filter(isWhite).length;

const KEYS: Key[] = NOTES.map((note) => {
  const before = NOTES.filter((other) => other < note && isWhite(other)).length;
  const isBlack = !isWhite(note);
  const width = (isBlack ? 0.62 : 1) / WHITE_COUNT;
  const left = before / WHITE_COUNT - (isBlack ? width / 2 : 0);

  return {
    note,
    isBlack,
    name: noteName(note),
    style: trustHTML(`left: ${(left * 100).toFixed(3)}%; width: ${(width * 100).toFixed(3)}%`),
  };
});

/** The middle row of the computer keyboard is the white keys, by position, so any layout works */
const TYPED = [
  ...["KeyA", "KeyW", "KeyS", "KeyE", "KeyD", "KeyF", "KeyT", "KeyG", "KeyY", "KeyH", "KeyU"],
  ...["KeyJ", "KeyK", "KeyO", "KeyL", "KeyP", "Semicolon"],
];

const isC = (note: number) => note % 12 === 0;

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  target.matches("input:not([type=range]):not([type=checkbox]), select, textarea");

export class Keyboard extends Component {
  @service declare synth: SynthService;

  @tracked octave = 4;

  #pressed = new Set<number>();
  #typed = new Map<string, number>();

  constructor(owner: Owner, args: object) {
    super(owner, args);
    window.addEventListener("keydown", this.type);
    window.addEventListener("keyup", this.untype);
    window.addEventListener("blur", this.releaseTyped);
    registerDestructor(this, () => {
      window.removeEventListener("keydown", this.type);
      window.removeEventListener("keyup", this.untype);
      window.removeEventListener("blur", this.releaseTyped);
    });
  }

  type = (event: KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    if (isTyping(event.target) || document.querySelector("dialog[open]")) return;

    if (event.code === "KeyZ") this.octave = Math.max(1, this.octave - 1);
    if (event.code === "KeyX") this.octave = Math.min(7, this.octave + 1);

    const index = TYPED.indexOf(event.code);

    if (index < 0 || this.#typed.has(event.code)) return;

    const note = (this.octave + 1) * 12 + index;

    this.#typed.set(event.code, note);
    this.synth.press(note);
  };

  untype = (event: KeyboardEvent) => {
    const note = this.#typed.get(event.code);

    if (note === undefined) return;
    this.#typed.delete(event.code);
    this.synth.release(note);
  };

  /** The window does not hear when a key goes up while another one is in front */
  releaseTyped = () => {
    for (const note of this.#typed.values()) this.synth.release(note);
    this.#typed.clear();
  };

  /** The held notes that a controller plays below and above the keys on the screen */
  get below() {
    return this.#names((note) => note < LOWEST);
  }

  get above() {
    return this.#names((note) => note > HIGHEST);
  }

  #names(isOutside: (note: number) => boolean) {
    return [...this.synth.held]
      .filter(isOutside)
      .sort((a, b) => a - b)
      .map(noteName)
      .join(" ");
  }

  isHeld = (note: number) => this.synth.held.has(note);

  press = (note: number, event: PointerEvent) => {
    const { currentTarget: key } = event;

    if (!(key instanceof HTMLElement)) return;
    // touch keeps the pointer on the first key, and then a slide plays only that key
    if (key.hasPointerCapture(event.pointerId)) key.releasePointerCapture(event.pointerId);
    if (event.buttons !== 1 || this.#pressed.has(note)) return;

    const { top, height } = key.getBoundingClientRect();

    this.#pressed.add(note);
    // near the front edge it is louder, like on Serum's keyboard
    this.synth.press(note, 0.35 + 0.65 * Math.min(1, Math.max(0, (event.clientY - top) / height)));
  };

  release = (note: number) => {
    if (this.#pressed.delete(note)) this.synth.release(note);
  };

  bend = (event: Event) => {
    if (event.target instanceof HTMLInputElement) this.synth.setBend(Number(event.target.value));
  };

  letBendGo = () => this.synth.setBend(0);

  mod = (event: Event) => {
    if (event.target instanceof HTMLInputElement)
      this.synth.setModWheel(Number(event.target.value));
  };

  <template>
    <div class="keyboard">
      <label class="wheel">
        <input
          type="range"
          min="-1"
          max="1"
          step="0.01"
          value={{this.synth.bend}}
          {{on "input" this.bend}}
          {{on "change" this.letBendGo}}
        />
        Bend
      </label>
      <label class="wheel">
        <input
          type="range"
          min="0"
          data-test-mod
          max="1"
          step="0.01"
          value={{this.synth.modWheel}}
          {{on "input" this.mod}}
        />
        Mod
      </label>

      <div class="keys" role="group" aria-label="Piano keyboard">
        {{#each KEYS key="note" as |key|}}
          <button
            type="button"
            tabindex="-1"
            class="key {{if key.isBlack 'black' 'white'}}"
            style={{key.style}}
            aria-label={{key.name}}
            data-note={{key.note}}
            data-held={{this.isHeld key.note}}
            {{on "pointerdown" (fn this.press key.note)}}
            {{on "pointerenter" (fn this.press key.note)}}
            {{on "pointerup" (fn this.release key.note)}}
            {{on "pointerleave" (fn this.release key.note)}}
            {{on "pointercancel" (fn this.release key.note)}}
          >{{#if (isC key.note)}}<span>{{key.name}}</span>{{/if}}</button>
        {{/each}}
        {{#if this.below}}<div class="outside" data-test-below>← {{this.below}}</div>{{/if}}
        {{#if this.above}}<div class="outside above" data-test-above>{{this.above}} →</div>{{/if}}
      </div>
    </div>

    <style scoped>
      .keyboard {
        display: flex;
        gap: 0.4rem;
        height: 100%;
      }

      .wheel {
        display: grid;
        grid-template-rows: minmax(0, 1fr) auto;
        justify-items: center;
        width: 2.4rem;
        font-size: 0.68rem;
        color: #9fb2d9;
      }

      .wheel input {
        height: 100%;
        direction: rtl;
        writing-mode: vertical-lr;
        accent-color: var(--app-accent-2);
      }

      .keys {
        position: relative;
        flex: 1;
        touch-action: none;
        user-select: none;
      }

      .key {
        --lit: transparent;

        position: absolute;
        top: 0;
        padding: 0;
        margin: 0;
        cursor: pointer;
      }

      .key[data-held] {
        --lit: var(--app-accent);
      }

      .white {
        height: 100%;
        background:
          linear-gradient(var(--lit), var(--lit)), linear-gradient(to bottom, #2a3a60, #4b6194);
        border: 1px solid var(--app-background);
        border-top: 0;
        border-radius: 0 0 0.25rem 0.25rem;
      }

      .black {
        z-index: 1;
        height: 62%;
        background: linear-gradient(var(--lit), var(--lit)), #070b16;
        border: 1px solid #02040a;
        border-bottom: 0.35rem solid #17223d;
        border-radius: 0 0 0.2rem 0.2rem;
      }

      .outside {
        position: absolute;
        top: 0.3rem;
        left: 0.3rem;
        z-index: 2;
        padding: 0.15rem 0.5rem;
        font-size: 0.8rem;
        font-weight: 600;
        color: var(--app-background);
        pointer-events: none;
        background: var(--app-accent);
        border-radius: 0.25rem;
      }

      .above {
        right: 0.3rem;
        left: auto;
      }

      span {
        position: absolute;
        inset-inline: 0;
        bottom: 0.2rem;
        font-size: 0.65rem;
        color: #b9c9ec;
        pointer-events: none;
      }
    </style>
  </template>
}
