"""Makes public/assets/khmer-measures.dat: the size of every Khmer glyph of the common Khmer fonts, with the letters it stands for.

InDesign and Acrobat can turn a font into another format (CFF) on the way into a PDF: the outlines are scaled, rounded and drawn with other curves, so
shapes.py's numbers don't fit them. What stays is how wide a glyph is, the box around it, how many strokes it has, how much ink, and where its middle is.
src/frontend/features/files/pdf-cff.ts measures the glyphs of such a font the same way and takes the nearest one of this list.

    python tools/khmer/measures.py <.ttf file> [more files]

Needs fontTools and uharfbuzz.
"""
import collections, multiprocessing, os, re, struct, sys
from fontTools.pens.basePen import BasePen
from fontTools.ttLib import TTFont
import shapes

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "public", "assets", "khmer-measures.dat")
STEPS = 12


class Ink(BasePen):
    def __init__(self, gs):
        super().__init__(gs)
        self.n, self.a, self.mx, self.my, self.X, self.Y = 0, 0.0, 0.0, 0.0, [], []

    def to(self, x, y):
        px, py = self.p
        c = px * y - x * py
        self.a += c
        self.mx += (px + x) * c
        self.my += (py + y) * c
        self.X.append(x)
        self.Y.append(y)
        self.p = (x, y)

    def _moveTo(self, p):
        self.p = self.first = p
        self.n += 1
        self.X.append(p[0])
        self.Y.append(p[1])

    def _lineTo(self, p):
        self.to(*p)

    def _curveToOne(self, b, c, d):
        a = self.p
        for i in range(1, STEPS + 1):
            t = i / STEPS
            u = 1 - t
            self.to(*(u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k] for k in (0, 1)))

    def _closePath(self):
        self.to(*self.first)

    _endPath = _closePath


def read(f):
    b = open(f, "rb").read()
    if b[:4] not in (b"\0\1\0\0", b"true"):
        return None
    try:
        t = TTFont(f, lazy=True)
        if "glyf" not in t or not any(0x1780 <= c <= 0x17B3 for c in t.getBestCmap() or {}):
            return None
        r = shapes.Outlines(b)
        G, sure = shapes.shaped(b, shapes.letters(t), r)
        k, gs, order, out = 1000 / t["head"].unitsPerEm, t.getGlyphSet(), t.getGlyphOrder(), []
        for g, s in G.items():
            s = re.sub("[\u25cc\u200b-\u200d]", "", s)
            if not shapes.KHMER.search(s) or re.search("[\u17a3\u17a4\u17b4\u17b5]", s):
                continue
            p = Ink(gs)
            gs[order[g]].draw(p)
            if not p.n or abs(p.a) < 1 or p.n > 255:
                continue
            m = [gs[order[g]].width * k, min(p.X) * k, min(p.Y) * k, max(p.X) * k, max(p.Y) * k, abs(p.a) / 2 * k * k / 20, p.mx / p.a / 3 * k, p.my / p.a / 3 * k]
            out.append(((p.n, *(round(v) for v in m)), s, 20 if g in sure else 1))
        return out
    except Exception as e:
        print("left out", os.path.basename(f), e)


def main():
    with multiprocessing.Pool(max(1, (os.cpu_count() or 2) // 2)) as pool:
        got = [x for x in pool.map(read, sys.argv[1:], 4) if x]
    votes = collections.defaultdict(collections.Counter)
    for x in got:
        for m, s, n in x:
            votes[m][s] += n
    T = sorted((m, shapes.pick(c)) for m, c in votes.items() if all(-32768 < v < 32768 for v in m))
    names = sorted({s for _, s in T})
    at, text = {s: i for i, s in enumerate(names)}, "\n".join(names).encode("utf-8")
    text += b"\n" * (-len(text) % 2)
    with open(OUT, "wb") as o:
        o.write(struct.pack("<II", len(text), len(T)) + text + b"".join(struct.pack("<10h", *m, at[s]) for m, s in T))
    print(len(got), "fonts,", len(T), "glyphs,", os.path.getsize(OUT) // 1024, "KB")


if __name__ == "__main__":
    main()
