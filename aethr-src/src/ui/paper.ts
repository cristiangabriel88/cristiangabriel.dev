/**
 * The live page colour (sRGB, 0..1). The chrome computes it from the scroll
 * position; `update` is called once per frame by the render loop, right
 * before the GL views draw, so the page and the pictures always agree on
 * the same colour in the same frame.
 */
export const paper = { r: 0.02, g: 0.02, b: 0.024, update: () => {} };
