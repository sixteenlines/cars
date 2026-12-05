"""Outlines the 'CT' speed-italic mark (Saira ExtraBold Italic, slanted cuts, tight gap) and writes SVG masters.

Same geometry as the chosen design board: viewBox 0 0 64 64, CT at font-size 30, centred on x=39,
baseline 42.8, three slanted lines shifted 6.5 right, the whole mark shifted 3.25 left.
"""
import sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

font_path, out_dir = sys.argv[1], sys.argv[2]
font = instantiateVariableFont(TTFont(font_path), {"wght": 800, "wdth": 100})
upm = font["head"].unitsPerEm
cmap = font.getBestCmap()
gs = font.getGlyphSet()
hmtx = font["hmtx"]

def kern(left, right):
    """Pair adjustment from GPOS (format 1 or 2), in font units; 0 if none."""
    if "GPOS" not in font: return 0
    for lookup in font["GPOS"].table.LookupList.Lookup:
        for st in lookup.SubTable:
            if st.LookupType == 9: st = st.ExtSubTable
            if getattr(st, "LookupType", lookup.LookupType) != 2: continue
            if left not in st.Coverage.glyphs: continue
            if st.Format == 1:
                ps = st.PairSet[st.Coverage.glyphs.index(left)]
                for r in ps.PairValueRecord:
                    if r.SecondGlyph == right and r.Value1 is not None:
                        return getattr(r.Value1, "XAdvance", 0) or 0
            elif st.Format == 2:
                c1 = st.ClassDef1.classDefs.get(left, 0)
                c2 = st.ClassDef2.classDefs.get(right, 0)
                v = st.Class1Record[c1].Class2Record[c2].Value1
                if v is not None and getattr(v, "XAdvance", 0): return v.XAdvance
    return 0

size, cx, baseline, off = 30, 39, 42.8, 6.5
s = size / upm
names = [cmap[ord("C")], cmap[ord("T")]]
k = kern(*names)
advances = [hmtx[names[0]][0] + k, hmtx[names[1]][0]]
total = sum(advances) * s
x = cx - total / 2 - off / 2
paths = []
for name, adv in zip(names, advances):
    pen = SVGPathPen(gs, ntos=lambda v: f"{v:.2f}".rstrip("0").rstrip("."))
    # font units (y up) -> svg (y down) at this size and position
    gs[name].draw(TransformPen(pen, (s, 0, 0, -s, x, baseline)))
    paths.append(pen.getCommands())
    x += adv * s
print(f"kern C-T: {k} units, letters span {cx - total/2 - off/2:.2f}..{x:.2f}", file=sys.stderr)

def bar(a, b, y, h=3.5):
    a, b, q = a + off - off / 2, b + off - off / 2, h * 0.25
    return f"{a+q:.2f},{y-h/2} {b+q:.2f},{y-h/2} {b-q:.2f},{y+h/2} {a-q:.2f},{y+h/2}"

right_edge = x  # after the loop: end of the T's advance
left_edge = off / 2 - 3.5 * 0.25  # left corner of the lowest bar
shift = 32 - (left_edge + right_edge) / 2  # centre the whole mark horizontally

def mark(ink, orange, ghost_opacity=0.55):
    return (f'<g transform="translate({shift:.2f} 0)">'
            f'<path fill="{ink}" d="{paths[0]} {paths[1]}"/>'
            f'<polygon fill="{ink}" fill-opacity="{ghost_opacity}" points="{bar(3, 12, 24)}"/>'
            f'<polygon fill="{ink}" fill-opacity="{ghost_opacity}" points="{bar(1.5, 10.5, 32)}"/>'
            f'<polygon fill="{orange}" points="{bar(0, 9, 40)}"/></g>')

INK_BG, WHITE, ORANGE = "#0B0B0C", "#FFFFFF", "#FF5A0A"

def write(name, body, vb="0 0 64 64"):
    open(f"{out_dir}/{name}", "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{body}</svg>\n')

# Rounded tile (favicons, in-app logo, "any" PWA icons)
write("tile.svg", f'<rect width="64" height="64" rx="14" fill="{INK_BG}"/>{mark(WHITE, ORANGE)}')
# Full square (apple-touch-icon: iOS rounds it itself)
write("square.svg", f'<rect width="64" height="64" fill="{INK_BG}"/>{mark(WHITE, ORANGE)}')
# Maskable: full bleed, mark scaled into the 80% safe zone
write("maskable.svg", f'<rect width="64" height="64" fill="{INK_BG}"/><g transform="translate(32 32) scale(0.78) translate(-32 -32)">{mark(WHITE, ORANGE)}</g>')
# Mark alone for light and dark backgrounds (docs, README, later use)
write("mark-dark.svg", mark(WHITE, ORANGE))
write("mark-light.svg", mark(INK_BG, "#E8590C"))
