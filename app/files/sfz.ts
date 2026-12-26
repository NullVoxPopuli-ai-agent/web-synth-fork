export interface Region {
  /** The path of the recording, from the folder of the SFZ file */
  sample: string;
  lowKey: number;
  highKey: number;
  lowVelocity: number;
  highVelocity: number;
  root: number | undefined;
  /** In semitones */
  tune: number;
  gain: number;
  /** -1 to 1 */
  pan: number;
  keyTrack: number;
  loop: { start: number; end: number } | undefined;
  isLooped: boolean | undefined;
}

const NAMES = ["c", "c#", "d", "d#", "e", "f", "f#", "g", "g#", "a", "a#", "b"];

function readKey(text: string | undefined) {
  if (text === undefined) return;
  if (/^-?\d+$/.test(text)) return Number(text);

  const [, name = "", flat, octave] = /^([a-g]#?)(b?)(-?\d+)$/i.exec(text) ?? [];
  const index = NAMES.indexOf(name.toLowerCase());

  // in SFZ, middle C is c4
  return index < 0 ? undefined : index - (flat ? 1 : 0) + (Number(octave) + 1) * 12;
}

/** Reads which recording an SFZ instrument plays for which keys. It leaves out all other settings. */
export function readSfz(text: string): Region[] {
  const levels: Record<string, Record<string, string>> = {};
  const order = ["control", "global", "master", "group", "region"];
  const regions: Record<string, string>[] = [];
  let current: string | undefined;

  const finish = () => {
    if (current === "region") {
      regions.push(Object.fromEntries(order.flatMap((name) => Object.entries(levels[name] ?? {}))));
    }
  };

  const source = text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
  // a value can have spaces, so it goes on until the next setting or header
  const parts = source.matchAll(/<(\w+)>|(\w+)=([^\r\n<]*?)(?=\s+\w+=|\s*[\r\n<]|\s*$)/g);

  for (const [, header, name, value] of parts) {
    if (header) {
      finish();
      current = header;
      levels[header] = {};
      // a new group ends the groups inside of the old one
      for (const inner of order.slice(order.indexOf(header) + 1)) delete levels[inner];
    } else if (current && name) {
      (levels[current] ??= {})[name] = value ?? "";
    }
  }

  finish();

  return regions
    .filter(({ sample }) => sample && !sample.startsWith("*"))
    .map((region) => {
      const key = readKey(region.key);
      const number = (name: string, fallback: number) => {
        const value = Number(region[name]);

        return region[name] === undefined || Number.isNaN(value) ? fallback : value;
      };
      const loopMode = region.loop_mode ?? region.loopmode;
      const loopEnd = number("loop_end", number("loopend", -1));

      return {
        sample: `${region.default_path ?? ""}${region.sample}`.replaceAll("\\", "/"),
        lowKey: readKey(region.lokey) ?? key ?? 0,
        highKey: readKey(region.hikey) ?? key ?? 127,
        lowVelocity: number("lovel", 0),
        highVelocity: number("hivel", 127),
        root: readKey(region.pitch_keycenter) ?? key,
        tune: number("transpose", 0) + number("tune", 0) / 100,
        gain: 10 ** (number("volume", 0) / 20),
        pan: number("pan", 0) / 100,
        keyTrack: number("pitch_keytrack", 100) / 100,
        loop:
          loopEnd > 0
            ? { start: number("loop_start", number("loopstart", 0)), end: loopEnd + 1 }
            : undefined,
        isLooped: loopMode === undefined ? undefined : loopMode.startsWith("loop"),
      };
    });
}
