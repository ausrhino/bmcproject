# 0011 - The markets band's rules are a reducer, its proof is data

- Status: accepted
- Date: 2026-12-05
- Tickets: #216

## Context

The markets band on the home page previews a sector's photograph on hover,
pins a sector on press, keeps the pinned photograph after the pointer leaves,
returns to the backdrop when nothing is pinned, unpins on Escape and cross-fades
one photograph over the other. All of that lived in `MarketSelector`'s render as
two `useState` cells and a third pair for the fade, with a state write during
render to schedule the outgoing photograph. Nothing could exercise a rule
without a browser, and the rules collided: a preview had to read the pin, a
press had to end a preview, and a fade had to know which of the two was
showing.

The panel's proof was also assembled elsewhere. `page.tsx` filtered `projects`
by market, capped them at three and built their anchors in its module scope, as
a second constant beside the one the data module exported.

## Decision

1. **One reducer.** `src/lib/market-selection.ts` holds the band's state —
   `pinned`, `preview`, `shown` and `outgoing` — and a `marketReducer` that
   takes `preview`, `press`, `leave`, `escape` and `settled` events. A new
   photograph is decided in the same step as the selection that chose it and the
   previous one becomes `outgoing`, so the cross-fade lands in one commit and
   never flashes the backdrop. A no-op event returns the state it was given, so
   it costs no render. The component dispatches; it no longer decides.
2. **The touch gate is on the event.** A preview carries `hoverable`, which the
   pointer handler sets from `pointerType === "mouse"`. Touch fires
   `pointerenter` just before the press, and a preview there would only flash a
   photograph.
3. **The pin owns the band.** A pinned sector's photograph stays while the
   pointer passes over a neighbour; only its own press releases it. The
   component sends `press` with a null market for that release, so the
   toggle rule ("the pressed pill releases") stays in the component and the
   reducer sees one intent.
4. **Proof is derived in the data module.** `data/markets.ts` exports
   `marketProof(market)` — the first three projects filed under it, linked to
   their cards — and `marketSectors`, the strip in order with its proof.
   `page.tsx` imports `marketSectors` and passes it through.

## Consequences

- `src/lib/market-selection.test.ts` feeds events and reads the state, so the
  preview, pin, release, Escape and cross-fade rules are tested without a
  browser. `src/lib/market-band.test.ts` keeps the component a dispatcher and
  the page a consumer.
- The band still opens with nothing pinned; keyboard visitors get the same
  photograph when they press, because the press selects.
- The proof cap and the projects' order live in one function; a market with no
  filed work shows its line alone.
- A new rule is an event or a branch in the reducer, not another `useState` in
  the component.
