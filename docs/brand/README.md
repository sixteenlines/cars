# Logo

Italic "CT" with three speed lines, the lowest one orange. Letters are Saira ExtraBold Italic
(SIL Open Font License), converted to outlines, so the SVGs need no font.

| File | Use |
|---|---|
| `mark-dark.svg` / `mark-light.svg` | The mark alone, for dark / light backgrounds |
| `tile.svg` | Rounded black tile: favicons, in-app logo, PWA "any" icons (also `src/web/public/icon.svg`) |
| `maskable.svg` | Full-bleed version with the mark inside the safe zone (Android adaptive icons) |

Regenerate (needs `fonttools` and the Saira italic variable font from github.com/google/fonts, `ofl/saira`):

```bash
python build.py Saira-Italic[wdth,wght].ttf out/
rsvg-convert -w 512 -h 512 out/tile.svg -o ../../src/web/public/icon-512.png   # etc.
```

The PNGs in `src/web/public` are rendered from these files. After changing them, bump `?v=` as noted in `src/web/index.html`.
