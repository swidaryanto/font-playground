# Font Playground

A Google Fonts pairing tool with a live preview, built with Next.js.

Pick a heading font and get body pairings. Every change shows up immediately on a real article, so you judge the pair on running text and not on a specimen line.

![Font Playground](docs/screenshot.png)

## What it does

- **Live preview on a real article.** Seven style levels (Eyebrow, Heading 1, Intro, Meta, Heading 2, Body, Caption) are applied to a 1200 × 1600 artboard. Click any text to select its style, and double-click it to edit the copy in place.
- **The full Google Fonts catalogue.** About 1,900 families, with metadata from [Fontsource](https://fontsource.org). Fonts load on demand from the Google Fonts css2 API.
- **Real weights only.** The Weight control lists only the weights a family actually ships. Only those weights are requested on the `wght` axis, and single-weight families are requested without an axis so they always load.
- **Character controls per style.** Family, weight, size, leading, tracking and alignment (left, center, right, justify).
- **Pairing suggestions.** Body fonts are suggested from the heading font's category, and you can apply one with a click.
- **Copy CSS.** Copies an `@import` for exactly the families and weights in use, plus one rule per style level.
- **Tools.** `V` Select (click picks a style; click again to edit). `T` Type (a single click edits).

## Stack

Next.js (App Router), React and CSS Modules. There are no UI libraries.

## Run locally

```bash
npm install
npm run dev
```

Refresh the font list from Fontsource:

```bash
node scripts/fetch-fonts.mjs
```

## Credits

Designed and built by [Septian Widaryanto](https://widaryanto.com). Fonts are served by Google Fonts.
