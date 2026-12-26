import { tracked } from "@glimmer/tracking";

import { modifier } from "ember-modifier";

/**
 * How large an element is on the screen, in pixels.
 * An SVG that draws with this has round circles, whatever shape the window has.
 */
export class Size {
  @tracked width: number;
  @tracked height: number;

  /** These count until the element is there */
  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
  }
}

export const measure = modifier((element: Element, [size]: [Size]) => {
  const observer = new ResizeObserver(() => {
    const { clientWidth, clientHeight } = element;

    // it is 0 while the element is hidden
    if (clientWidth === 0 || clientHeight === 0) return;
    size.width = clientWidth;
    size.height = clientHeight;
  });

  observer.observe(element);

  return () => observer.disconnect();
});
