import { tracked } from "@glimmer/tracking";
import Service, { service } from "@ember/service";

import { labelOf } from "#serum/compile.ts";
import { TAPS } from "#synth/taps.ts";

import type PatchService from "./patch.ts";

export interface Place {
  /** Stays the same when the place gets another name in the engine, as an effect that moves does */
  key: unknown;
  /** One of the names in `TAPS` */
  name: string;
  label: string;
  isOn: boolean;
}

const OUTPUT: Place = { key: TAPS.output, name: TAPS.output, label: "Output", isOn: true };

const SOURCES = [
  { id: 0, label: "Osc A" },
  { id: 1, label: "Osc B" },
  { id: 2, label: "Osc C" },
  { id: 4, label: "Sub" },
  { id: 3, label: "Noise" },
] as const;

/** Which places in the engine the scopes show, and how. It stays when their tile closes. */
export default class ScopesService extends Service {
  @service declare patch: PatchService;

  @tracked milliseconds = 20;
  /** Makes quiet sounds as high as loud ones */
  @tracked isFitted = true;
  @tracked chosen: ReadonlySet<unknown> = new Set([OUTPUT.key]);

  /** In the order that the sound goes through them */
  get places(): Place[] {
    const { patch } = this;
    const effects = patch.effects.map(({ rack, item, name, id }) => ({
      rack,
      key: item,
      name: TAPS.effect(id),
      label: labelOf(name, id),
      isOn: patch.setting(name, id, "kParamEnable").isOn,
    }));
    const inRack = (rack: number) => effects.filter((effect) => effect.rack === rack);

    return [
      ...SOURCES.map(({ id, label }) => ({
        key: TAPS.sources[id],
        name: TAPS.sources[id],
        label,
        isOn: patch.setting("Oscillator", id, "kParamEnable").isOn,
      })),
      ...TAPS.filters.map((name, id) => ({
        key: name,
        name,
        label: `Filter ${id + 1}`,
        isOn: patch.setting("VoiceFilter", id, "kParamEnable").isOn,
      })),
      ...TAPS.buses.flatMap((name, id) => [
        ...inRack(id + 1),
        { key: name, name, label: `Bus ${id + 1}`, isOn: true },
      ]),
      ...inRack(0),
      OUTPUT,
    ];
  }

  isChosen = ({ key }: Place) => this.chosen.has(key);

  get shown() {
    return this.places.filter(this.isChosen);
  }

  toggle = ({ key }: Place) => {
    const chosen = new Set(this.chosen);

    if (!chosen.delete(key)) chosen.add(key);
    this.chosen = chosen;
  };
}
