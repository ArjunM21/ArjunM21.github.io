# Personal academic website

This is the source of Arjun M.'s academic website, live at <https://arjunm21.github.io/>.
It is plain HTML, CSS and JavaScript hosted on GitHub Pages. There is nothing to build or install.

## File map

| File | What |
|---|---|
| `index.html` | Page shell, meta tags, section skeletons, `<noscript>` fallbacks |
| `css/style.css` | Design tokens, layout, components, print styles |
| `js/data.js` | **All content** (`window.SITE`) |
| `js/render.js` | Reads `window.SITE`, fills the sections; theme toggle; nav behaviour |
| `css/sim.css`, `js/sim.js` | The hero simulation, self-contained, mounts into `#sim` |
| `assets/favicon.svg`, `assets/og.png` | Icon and 1200×630 social preview |
| `assets/og-source.html` | Source of the social preview image; the comment at its top says how to re-render it |
| `404.html`, `robots.txt`, `sitemap.xml`, `.nojekyll`, `README.md` | Housekeeping |


## How to edit content

Edit `js/data.js`. It is plain text in quotes. Keep the quotes and commas, then preview the page before publishing.

- **Add a publication:** in the `publications` list, copy an existing entry from `{` to `},`, paste it and change the fields. `type` is `"journal"` or `"conference"`. `status` is `"published"`, `"submitted"` or `"in-preparation"`. Within each status group, the page keeps the order in the file.
- **Hide an item** (publication, research theme or project): add `show: false,` inside its `{ ... }`.
- **Remove the "incoming" line:** set `profile.incoming` to `""`.
- **Add a CV PDF:** make a redacted copy (no phone number, email address or other private details), put it in `assets/`, and set `profile.cvPdf` to its path, for example `"assets/Arjun_M_CV.pdf"`. A download button then appears.
- **Add a profile link:** add `{ label: "...", url: "https://..." },` to `profile.links`.

A few things are also written directly into other files, so that they show without JavaScript and in link previews. If you change your name, role, affiliation, tagline, About paragraphs, interests, contact note or profile links, update `index.html` too. Emptying one of these in `js/data.js` does not remove the copy written in `index.html`, so delete it there as well. The "incoming" line is only in `js/data.js`. Your name also appears in `404.html` and as `me` in `js/data.js` (the author name shown in bold). The preview image has the name, role and tagline drawn into it (see `assets/og-source.html`).

## Preview on your computer

In a terminal, from the project folder, run:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`. Press Ctrl+C in the terminal to stop.

## Publish

```bash
git add -A
```

```bash
git commit -m "Update website content"
```

```bash
git push
```

GitHub Pages redeploys in about a minute.

## Privacy

The site deliberately has no email address, phone number or photo. Check any PDF you add for these first. Covering text with a black box may not remove it, so delete it from the source document and export again.

Anyone can read the published files, including `js/data.js`. Items hidden with `show: false` and comments in that file are not private. Delete anything that must not be seen.

## The simulation at the top of the page

The "Fleet dispatch" panel is an illustrative toy model: a hand-written two-level heuristic that moves computing load between four made-up sites according to price and carbon signals. It is not a trained agent and its numbers are not results from any paper. Its constants are at the top of `js/sim.js` if you want to change how it behaves.
