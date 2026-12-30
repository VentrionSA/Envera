# Envera Holding

Marketing site for Envera Holding — the commodities trading company of
Vision Holding Company W.L.L., Manama, Bahrain. Headquartered in Baku, Azerbaijan.

Next.js 16 (app router, Turbopack), React 19, TypeScript, Tailwind v4. No runtime
dependencies beyond React; the page is statically prerendered.

## Running it

```
npm install
npm run dev        # http://localhost:3000
npm run build      # production build, must pass before committing
npm run typecheck
```

## Where things are

- `lib/content.ts` — every piece of copy on the page, in one file. The "About"
  paragraph is the company's own wording and is used verbatim.
- `app/globals.css` — the design tokens. The navy `#03173c` and the near-white
  `#e9f0fa` are sampled from the company mark.
- `components/Globe.tsx` — the wireframe globe, drawn to the construction of the
  mark, and the header lock-up.
- `components/CorridorMap.tsx` — the trade corridor map. It narrows its frame on
  phones, where the whole world is illegible.
- `lib/land.ts` — generated. Run `npm run build:map` to regenerate it from
  `world-atlas`; it is committed so the build needs no geo dependencies.

## Still to fill in

`COMPANY.phone` in `lib/content.ts` is a placeholder, `+973 **** ****`. While it
carries asterisks Contact shows it as plain text rather than a dial link; replace
it with the real number and it becomes a `tel:` link on its own.

## Images

Real photographs only: no AI-generated or rendered pictures. Captions say what a
photo shows and never present a stock photo as Envera's own site, cargo or supplier.
Nothing from Envera's Instagram belongs on the page (the owner's request).

From Pexels (free commercial licence, pexels.com/license), by photo ID:

| File | Pexels ID | Photographer |
| --- | --- | --- |
| bitumen-spreader | 33189476 | Tom Shamberger |
| road-paving | 5924641 | Tom Shamberger |
| refinery-night | 10396413 | Tom Fisk |
| port-dawn | 3848789 | Tom Fisk |
| quay-cranes | 3856440 | Tom Fisk |
| hero/port-night | 3075996 | Tom Fisk |
| woven-sacks | 9348645 | Konstantin Mishchenko |
| sack-loading | 40447526 | Abdul Hady |
| fertiliser-granules | 31673795 | Kashif Shah |
| field-spreader | 14242188 | Matt Jerome Connor |
| sulphur-mine | 6420914 | Maxime Levrel |
| sulphur-crust | 4581165 | ArtHouse Studio |

The rest were supplied by the owner, who confirmed on 30 December 2026 that they hold licences for them.

`public/og.jpg` is the Open Graph image: a snapshot of the home page at 1200x630,
with the navigation links hidden. Keep it a small JPEG — WhatsApp skips preview
images that are too heavy. Retake it whenever the hero changes.

## Trade Control (`/control`)

A demonstration of a sanctions desk, reached from the footer. The passcode screen is cosmetic (see `Gate.tsx`): never put real data behind it.

- `lib/control/data.ts`: invented parties, stakes, ships, deals and watchlist. Only the jurisdiction tiers and port positions are real; the tiers are a dated copy.
- `lib/control/engine.ts`: name matching, the 50% rule, AIS-gap reach, findings and what a release would free. Nothing on screen is a hand-written result.
- `components/control/state.tsx`: one selection and one set of filters shared by all five views. Decisions, the alert line and trial stakes are kept in the visitor's own browser.
- `public/control-map.json`: country outlines, rebuilt with `npm run build:control-map`. Crimea is drawn as its own jurisdiction because the embargo treats it as one.
