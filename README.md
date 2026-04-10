# Sigil

A tarot-and-journal practice. Draw a spread, write a gloss.

**Live:** https://ryandward.github.io/sigil/

## What it is

A single-page web app for personal tarot work:

- Draw a three-card or single-card spread from the 22 Major Arcana
- Flip cards to reveal meaning; reversed cards render in rubric red
- Write a journal entry about what you drew
- Browse past entries, expand to read in full

Entries persist to `localStorage`. No account, no server, no analytics. Refresh the page and everything you wrote is still there.

## Design

Two typographic voices:

- **Content voice** — serif (EB Garamond) for the masthead, card content, journal prose, and the operative Draw verb
- **Chrome voice** — monospace (IBM Plex Mono) for nav, section markers, metadata, secondary actions, slot labels

Four-channel palette:

- **Ground** and **ink** invert between light and dark modes (the visible mode toggle)
- **Metal** (gold) and **rubric** (cinnabar red) are stable across modes — same hue, lightness adjusted for legibility

The dark mode reference is Anton LaVey's *Satanic Bible* paperback and Damien Echols' Sounds True book covers: near-black ground, single symbol, restrained book-face serif. The light mode reference is Books of Hours and Blake's illuminated printing: warm cream ground, old gold, ink-black type.

Rubric ink appears in exactly three places, all operative or inscriptional:

1. Reversed cards (the shadow reading)
2. The Draw action button (the ritual verb)
3. The initial drop cap of an expanded journal entry (the opening of a personal text)

## Running locally

Pure static HTML + CSS + JS. No build step, no dependencies, no package manager.

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000/`.

Or just open `index.html` directly in a browser.

## Architecture

CSS is organized as [CUBE CSS](https://cube.fyi/) with cascade layers:

```
styles/
├── reset.css         browser normalization
├── tokens.css        raw values, intent aliases, element styles
├── compositions.css  layout primitives (geometry only)
├── blocks.css        component-scoped styles
├── utilities.css     single-purpose overrides
├── exceptions.css    [data-*] state mappings
└── index.css         layer imports
```

JavaScript manages state via `data-*` attributes; CSS maps data to visuals in `exceptions.css`. See `script.js` for the flow.
