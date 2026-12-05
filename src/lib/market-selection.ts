/**
 * State for the markets band. Kept pure so the preview, pin and cross-fade
 * rules can be tested without a DOM.
 *
 * The band has two selections that do different jobs. The **pinned** market is
 * the one the visitor pressed: it holds the sentence and recent work under the
 * pills, and keeps its photograph once the pointer leaves. The **preview** is
 * the one the pointer is over, while it is over it: it swaps the photograph
 * without touching the words, and switching it cross-fades one photograph over
 * the other.
 *
 * The state carries two types: the market keys a selection names (`Key`) and
 * the photograph the band shows for one (`Photo`). In the band a key is a
 * market name and a photo is its image, but the split is what lets the rules be
 * fed keys and photos in a test without a DOM.
 */

export type MarketState<Key, Photo> = {
  /** The market the visitor pressed, or null with nothing pinned. */
  pinned: Key | null;
  /** The market under the pointer, or null when the pointer has left the row. */
  preview: Key | null;
  /** The photograph on top. Always one of the band's photographs. */
  shown: Photo;
  /** The photograph fading out beneath `shown`, or null between fades. */
  outgoing: Photo | null;
};

export type MarketEvent<Key> = {
  type: "preview" | "press" | "leave" | "escape" | "settled";
  /** The market being previewed or pressed. */
  market?: Key | null;
  /**
   * Whether this pointer can hover. Touch fires `pointerenter` just before the
   * press, so a preview from it would only flash a photograph. Defaults to true.
   */
  hoverable?: boolean;
};

export type MarketOptions<Key, Photo> = {
  /** What the band shows with nothing pinned or previewed. */
  backdrop: Photo;
  /** The photograph that stands in for a market, when it has one. */
  photoFor: (market: Key) => Photo | undefined;
};

/** Which market the band should be showing: the pin first, then the preview. */
function selected<Key, Photo>(state: MarketState<Key, Photo>): Key | null {
  return state.pinned ?? state.preview;
}

/**
 * The opening state: nothing pinned or previewed, so the band shows its own
 * backdrop and has nothing to fade out.
 */
export function initialMarketState<Key, Photo>(
  backdrop: Photo,
): MarketState<Key, Photo> {
  return { pinned: null, preview: null, shown: backdrop, outgoing: null };
}

/**
 * Apply one event.
 *
 * The new selection is worked out first so the photograph the band should show
 * is decided in the same step as the selection that chose it; a photo swap is
 * never a separate render that could flash the backdrop.
 */
export function marketReducer<Key, Photo>(
  state: MarketState<Key, Photo>,
  event: MarketEvent<Key>,
  { backdrop, photoFor }: MarketOptions<Key, Photo>,
): MarketState<Key, Photo> {
  // The fade finished: drop the outgoing layer and leave the selection alone.
  if (event.type === "settled") {
    return state.outgoing === null ? state : { ...state, outgoing: null };
  }

  const selection: MarketState<Key, Photo> = { ...state };

  switch (event.type) {
    case "preview":
      if (event.hoverable ?? true) selection.preview = event.market ?? null;
      break;
    case "press":
      selection.pinned = event.market ?? null;
      // A press ends the preview: the pinned photograph takes over, and the
      // pointer is still over the pill it just pressed.
      selection.preview = null;
      break;
    case "leave":
      selection.preview = null;
      break;
    case "escape":
      // Escape unpins. The preview it may reveal is the pointer's business.
      selection.pinned = null;
      break;
  }

  // Nothing the event asked for changed, so keep the reference the band holds.
  if (selection.pinned === state.pinned && selection.preview === state.preview) {
    return state;
  }

  const market = selected(selection);
  const next = (market === null ? undefined : photoFor(market)) ?? backdrop;

  if (next === state.shown) {
    return selection;
  }

  // The photograph on top becomes the one behind it, so a sweep along the
  // pills cross-fades instead of dipping to the backdrop between sectors.
  return { ...selection, shown: next, outgoing: state.shown };
}
