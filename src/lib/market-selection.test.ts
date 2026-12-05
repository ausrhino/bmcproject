import { test } from "node:test";
import assert from "node:assert/strict";
import {
  initialMarketState,
  marketReducer,
  type MarketEvent,
  type MarketState,
} from "./market-selection.ts";

type Market = "Power" | "Water" | "Oil";
type Photo = string;
type State = MarketState<Market, Photo>;

const backdrop = "backdrop";
const photos: Record<Market, Photo> = {
  Power: "power.jpg",
  Water: "water.jpg",
  Oil: "oil.jpg",
};

const run = (state: State, event: MarketEvent<Market>) =>
  marketReducer(state, event, { backdrop, photoFor: (market) => photos[market] });

const open = initialMarketState<Market, Photo>(backdrop);

test("the band opens on its backdrop with nothing pinned", () => {
  assert.deepEqual(open, {
    pinned: null,
    preview: null,
    shown: backdrop,
    outgoing: null,
  });
});

test("hovering a pill previews its photograph without changing the words", () => {
  const state = run(open, { type: "preview", market: "Power" });

  assert.equal(state.preview, "Power");
  assert.equal(state.pinned, null, "a preview is not a selection");
  assert.equal(state.shown, photos.Power);
  assert.equal(state.outgoing, backdrop, "the backdrop fades out beneath it");
});

test("sweeping from one preview to the next cross-fades the two photographs", () => {
  const power = run(open, { type: "preview", market: "Power" });
  const water = run(power, { type: "preview", market: "Water" });

  assert.equal(water.shown, photos.Water);
  assert.equal(water.outgoing, photos.Power, "the previous photograph holds beneath");
  assert.notEqual(water.outgoing, backdrop, "the band never dips to the backdrop mid-sweep");
});

test("re-entering the same preview does not restart the fade", () => {
  const power = run(open, { type: "preview", market: "Power" });

  assert.equal(run(power, { type: "preview", market: "Power" }), power);
});

test("leaving the row with nothing pinned returns to the backdrop", () => {
  const previewed = run(open, { type: "preview", market: "Power" });

  assert.deepEqual(run(previewed, { type: "leave" }), {
    pinned: null,
    preview: null,
    shown: backdrop,
    outgoing: photos.Power,
  });
});

test("a touch preview is ignored, so a tap does not flash a photograph", () => {
  const state = run(open, { type: "preview", market: "Power", hoverable: false });

  assert.equal(state, open);
});

test("leaving the row with nothing previewed is a no-op", () => {
  assert.equal(run(open, { type: "leave" }), open);
});

test("pressing a pill pins it and shows its photograph", () => {
  const state = run(open, { type: "press", market: "Power" });

  assert.equal(state.pinned, "Power");
  assert.equal(state.preview, null, "the press ends the preview");
  assert.equal(state.shown, photos.Power);
});

test("pressing a pill the pointer is already previewing does not fade it again", () => {
  const previewed = run(open, { type: "preview", market: "Power" });
  const pressed = run(previewed, { type: "press", market: "Power" });

  assert.equal(pressed.pinned, "Power");
  assert.equal(pressed.shown, photos.Power);
  assert.equal(pressed.outgoing, backdrop, "the fade already under way carries on");
});

test("a pinned sector keeps its photograph after the pointer leaves", () => {
  const pinned = run(open, { type: "press", market: "Power" });

  assert.deepEqual(run(pinned, { type: "leave" }), pinned);
});

test("hovering another pill while one is pinned leaves the pinned photograph", () => {
  // The pin owns the band: its words, its line and its photograph stay until
  // it is released, so a stray pointer over a neighbour cannot unpick it.
  const pinned = run(open, { type: "press", market: "Power" });
  const previewed = run(pinned, { type: "preview", market: "Water" });

  assert.equal(previewed.pinned, "Power", "the words stay on the pinned sector");
  assert.equal(previewed.preview, "Water", "the preview is still recorded");
  assert.equal(previewed.shown, photos.Power, "and the photograph does too");
});

test("leaving after that preview leaves the pinned photograph in place", () => {
  const pinned = run(open, { type: "press", market: "Power" });
  const swept = run(run(pinned, { type: "preview", market: "Water" }), {
    type: "leave",
  });

  assert.equal(swept.shown, photos.Power);
  assert.equal(swept.pinned, "Power");
});

test("pressing the pinned pill again releases it", () => {
  const pinned = run(open, { type: "press", market: "Power" });
  // The press is what releases; the component sends the mark instead of the key.
  const released = run(pinned, { type: "press", market: null });

  assert.equal(released.pinned, null);
  assert.equal(released.shown, backdrop);
});

test("pressing with no market releases the pin", () => {
  const pinned = run(open, { type: "press", market: "Power" });

  assert.equal(run(pinned, { type: "press" }).pinned, null);
});

test("pressing a second pill moves the pin to it", () => {
  const power = run(open, { type: "press", market: "Power" });

  assert.equal(run(power, { type: "press", market: "Water" }).pinned, "Water");
});

test("Escape unpins and returns the band to the backdrop", () => {
  const pinned = run(open, { type: "press", market: "Power" });
  const escaped = run(pinned, { type: "escape" });

  assert.equal(escaped.pinned, null);
  assert.equal(escaped.shown, backdrop);
  assert.equal(escaped.outgoing, photos.Power);
});

test("Escape with nothing pinned is a no-op", () => {
  assert.equal(run(open, { type: "escape" }), open);
});

test("the settled event clears the outgoing layer", () => {
  const faded = run(run(open, { type: "preview", market: "Power" }), {
    type: "settled",
  });

  assert.equal(faded.outgoing, null);
  assert.equal(faded.shown, photos.Power, "the incoming photograph stays");
});

test("settling with nothing fading is a no-op", () => {
  const pinned = run(run(open, { type: "press", market: "Power" }), {
    type: "settled",
  });

  assert.equal(run(pinned, { type: "settled" }), pinned);
});

test("a pinned pill the pointer hovers does not fade its photograph twice", () => {
  const pinned = run(run(open, { type: "press", market: "Power" }), {
    type: "settled",
  });
  const hovered = run(pinned, { type: "preview", market: "Power" });

  assert.equal(hovered.shown, pinned.shown, "the photograph it already shows");
  assert.equal(hovered.outgoing, null, "and nothing new fades beneath it");
});

test("a market with no photograph of its own falls back to the backdrop", () => {
  const state = marketReducer<Market, Photo>(
    open,
    { type: "press", market: "Oil" },
    { backdrop, photoFor: () => undefined },
  );

  assert.equal(state.pinned, "Oil");
  assert.equal(state.shown, backdrop, "the band never shows an empty photograph");
});
