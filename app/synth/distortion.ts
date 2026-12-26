/** The distortion shapes. The oscillator warps and the distortion effect share them. */
export const DISTORTION_NAMES = [
  "Tube",
  "SoftClip",
  "HardClip",
  "Diode1",
  "Diode2",
  "LinFold",
  "SinFold",
  "ZeroSquare",
  "Downsample",
  "Asym",
  "Rectify",
  "XShaper",
  "XShaperAsym",
  "SineShaper",
  "StompBox",
  "TapeSat",
  "SoftSat",
  "Overdrive",
] as const;

export type DistortionName = (typeof DISTORTION_NAMES)[number];

const clip = (x: number) => (x > 1 ? 1 : x < -1 ? -1 : x);

/** A triangle wave from the input: what goes over the edge comes back */
const fold = (x: number) => {
  const at = (((x + 1) % 4) + 4) % 4;

  return at < 2 ? at - 1 : 3 - at;
};

/** `drive` is 0 to 1. `Downsample` is not here, because it needs to remember samples. */
export function distort(name: DistortionName, x: number, drive: number, graph?: Float32Array) {
  switch (name) {
    case "Tube": {
      const pushed = x * (1 + drive * drive * 40);

      return (Math.tanh(pushed + 0.2 * drive) - Math.tanh(0.2 * drive)) * (1 - 0.3 * drive);
    }
    case "SoftClip":
    case "SoftSat": {
      const pushed = x * (1 + drive * drive * (name === "SoftSat" ? 12 : 30));

      return pushed / (1 + Math.abs(pushed)) + x * (1 - drive) * 0.3;
    }
    case "HardClip":
      return clip(x * (1 + drive * drive * 30));
    case "Diode1": {
      const pushed = x * (1 + drive * drive * 30);

      return pushed > 0 ? 1 - Math.exp(-pushed) : clip(pushed * 0.6);
    }
    case "Diode2": {
      const pushed = x * (1 + drive * drive * 30);
      const size = Math.abs(pushed);
      const open = Math.max(0, size - 0.2 * drive);

      return Math.sign(pushed) * (1 - Math.exp(-open * 1.4));
    }
    case "LinFold":
      return fold(x * (1 + drive * 15));
    case "SinFold":
      return Math.sin((x * (1 + drive * 15) * Math.PI) / 2);
    case "ZeroSquare": {
      const square = Math.sign(x) * Math.min(1, Math.abs(x) * 50);

      return x + (square * 0.8 - x) * drive;
    }
    case "Asym": {
      const pushed = x * (1 + drive * drive * 20) + drive * 0.5;

      return Math.tanh(pushed) - Math.tanh(drive * 0.5);
    }
    case "Rectify":
      return x + (Math.abs(x) - x) * drive;
    case "XShaper":
    case "XShaperAsym": {
      if (!graph) return clip(x * (1 + drive * 4));

      const size = graph.length - 1;
      const input = clip(x);
      const at = name === "XShaper" ? Math.abs(input) : (input + 1) / 2;
      const shaped = graph[Math.round(at * size)]!;
      const out = name === "XShaper" ? Math.sign(input) * shaped : shaped * 2 - 1;

      return x + (out - x) * drive;
    }
    case "SineShaper":
      return x + (Math.sin(clip(x) * Math.PI * (0.5 + drive * 2.5)) - x) * Math.min(1, drive * 2);
    case "StompBox": {
      const pushed = x * (1 + drive * drive * 80);

      return clip((pushed + 0.15) / (1 + 0.6 * Math.abs(pushed)) - 0.15) * 0.8;
    }
    case "TapeSat": {
      const pushed = x * (1 + drive * 5);

      return (
        (pushed - (pushed * pushed * pushed) / 9) * (Math.abs(pushed) < 1.7 ? 0.7 : 0) +
        (Math.abs(pushed) < 1.7 ? 0 : Math.sign(pushed) * 0.8)
      );
    }
    case "Overdrive": {
      const pushed = x * (1 + drive * drive * 60);

      return (2 / Math.PI) * Math.atan(pushed * 1.5) * (1 - drive * 0.2);
    }
    case "Downsample":
      return x;
  }
}
