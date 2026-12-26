# Font Playground

A Google Fonts pairing tool with a live preview.

Pick a heading font and get body pairings. Every change shows up on a real article, so the pair is judged on running text, not on a specimen line.

![Font Playground](docs/screenshot.png)

## What it does

- Seven style levels (Eyebrow, Heading 1, Intro, Meta, Heading 2, Body, Caption) sit on a 1200 × 1600 artboard. Click any text to select its style, and double-click to edit the copy.
- About 1,900 Google Fonts families, with metadata from [Fontsource](https://fontsource.org). Fonts load on demand.
- Weight, size, leading, tracking, and alignment are set per style, and only the weights a family actually ships are offered.
- Body fonts are suggested from the heading font’s category.
- Copy CSS for exactly the families and weights in use.

Next.js, React, and CSS Modules. No UI libraries.

Live: [font-playground-iota.vercel.app](https://font-playground-iota.vercel.app/)
