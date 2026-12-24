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

The site carries no photography. The slots for it are the hero and the band above
Contact; Envera's own operational photographs belong there rather than stock.
