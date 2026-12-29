import { modifier } from "ember-modifier";

export type Draw = (context: CanvasRenderingContext2D, width: number, height: number) => void;

/** Draws again when something that `draw` reads has changed, or when the canvas has a new size */
export const paint = modifier((canvas: HTMLCanvasElement, [draw]: [Draw]) => {
  let drawnWidth = 0;
  let drawnHeight = 0;
  const run = () => {
    const context = canvas.getContext("2d");
    const { clientWidth, clientHeight } = canvas;

    // it also draws at a size of 0, as in a tile that is not on the page yet: what `draw` reads
    // the first time is what makes it run again
    if (!context) return;

    const width = Math.floor(clientWidth * devicePixelRatio);
    const height = Math.floor(clientHeight * devicePixelRatio);

    drawnWidth = clientWidth;
    drawnHeight = clientHeight;

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    } else {
      context.reset();
    }

    context.scale(devicePixelRatio, devicePixelRatio);
    draw(context, clientWidth, clientHeight);
  };
  const observer = new ResizeObserver(() => {
    if (canvas.clientWidth !== drawnWidth || canvas.clientHeight !== drawnHeight) run();
  });

  run();
  observer.observe(canvas);

  return () => observer.disconnect();
});

export const COLORS = {
  accent: "#22e6ff",
  accent2: "#ff3dc8",
  violet: "#9d7bff",
  faint: "rgb(34 230 255 / 0.18)",
  grid: "rgb(120 150 210 / 0.12)",
};
