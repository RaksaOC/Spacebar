"""Makes public/assets/khmer-shapes.dat: the outline of every Khmer glyph of the common Khmer fonts, as a number, with the letters it stands for.

Word, InDesign and others write PDFs that name Khmer letters wrongly. The outlines in the PDF are still the font's own, so
src/frontend/features/files/pdf-khmer.ts finds each one in this list and gets the right letters back. Only numbers are kept, nothing of the fonts themselves.

Another version of a font has the same letters a little moved, so there is a second list: how an outline is built (its curves and
which points lie on them), without where the points are. An outline that the second list names right is left out of the first.

    python tools/khmer/shapes.py <folder with .ttf files> [more folders]
    python tools/khmer/shapes.py --add <.ttf file> [more files]

The second way keeps the list as it is and only adds what it doesn't know: a new list from all the fonts can change letters that are read well now.

Needs fontTools and uharfbuzz. The hash here and in pdf-khmer.ts must stay the same.
"""
import collections, glob, hashlib, multiprocessing, os, re, struct, sys
from fontTools.ttLib import TTFont

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "public", "assets", "khmer-shapes.dat")
KHMER = re.compile("[\u1780-\u17ff\u19e0-\u19ff]")


def fnv(values):
    h = 0x811C9DC5
    for v in values:
        v &= 0xFFFF
        h = ((h ^ (v & 255)) * 0x01000193) & 0xFFFFFFFF
        h = ((h ^ (v >> 8)) * 0x01000193) & 0xFFFFFFFF
    return h


class Outlines:
    """the glyf table read as it stands in the file, so nothing is rounded"""

    def __init__(self, b):
        self.b, self.T, self.had, self.built = b, {}, {}, {}
        for i in range(struct.unpack(">H", b[4:6])[0]):
            tag, _, at, size = struct.unpack(">4sIII", b[12 + i * 16:28 + i * 16])
            self.T[tag.decode("latin1")] = (at, size)
        self.long = struct.unpack(">h", b[self.T["head"][0] + 50:self.T["head"][0] + 52])[0]

    def at(self, g):
        o, size = self.T["loca"]
        if (g + 2) * (4 if self.long else 2) > size:
            return 0, 0
        a, z = struct.unpack(">II", self.b[o + g * 4:o + g * 4 + 8]) if self.long else (x * 2 for x in struct.unpack(">HH", self.b[o + g * 2:o + g * 2 + 4]))
        return a + self.T["glyf"][0], z + self.T["glyf"][0]

    def hash(self, g, deep=0):
        if g not in self.had:
            try:
                self.had[g] = self.read(g, deep)
            except (struct.error, IndexError):
                self.had[g] = 0
        return self.had[g]

    def read(self, g, deep):
        a, z = self.at(g)
        b = self.b
        if z <= a or deep > 5:
            return 0
        n, p = struct.unpack(">h", b[a:a + 2])[0], a + 10
        if n < 0:  # made of other glyphs
            L, made = [0xFFFF], [0xFFFE]
            while True:
                f, k = struct.unpack(">HH", b[p:p + 4])
                p += 4
                h = self.hash(k, deep + 1)
                made += [self.built.get(k, 0) & 0xFFFF, self.built.get(k, 0) >> 16]
                xy = struct.unpack(">hh", b[p:p + 4]) if f & 1 else struct.unpack(">bb", b[p:p + 2])
                p += 4 if f & 1 else 2
                m = 1 if f & 8 else 2 if f & 0x40 else 4 if f & 0x80 else 0
                L += [h & 0xFFFF, h >> 16, *xy, *struct.unpack(f">{m}h", b[p:p + m * 2])]
                p += m * 2
                if not f & 0x20:
                    self.built[g] = fnv(made)
                    return fnv(L)
        ends = struct.unpack(f">{n}H", b[p:p + n * 2])
        p += n * 2
        p += 2 + struct.unpack(">H", b[p:p + 2])[0]
        count, F = ends[-1] + 1 if n else 0, []
        while len(F) < count:
            f = b[p]
            p += 1
            F.append(f)
            if f & 8:
                F += [f] * b[p]
                p += 1
        F, L = F[:count], list(ends)
        if count >= 12:  # simpler ones look alike in every script
            self.built[g] = fnv(L + [f & 1 for f in F])
        for short, same in ((2, 16), (4, 32)):
            for f in F:
                if f & short:
                    L.append(b[p] if f & same else -b[p])
                    p += 1
                elif f & same:
                    L.append(0)
                else:
                    L.append(struct.unpack(">h", b[p:p + 2])[0])
                    p += 2
        return fnv(L + [f & 1 for f in F])


def letters(t):
    """glyph number -> its letters: from the font's own list of letters, then through every joining rule it has"""
    G = {}
    for c, g in sorted(t.getBestCmap().items()):
        if 0xE000 <= c <= 0xF8FF:  # a font's own code says nothing
            continue
        if g not in G or KHMER.match(chr(c)):
            if c not in (0x17A3, 0x17A4, 0x17B4, 0x17B5) or g not in G:
                G[g] = chr(c)
    rules = []
    for lookup in t["GSUB"].table.LookupList.Lookup if "GSUB" in t and t["GSUB"].table.LookupList else []:
        for s in lookup.SubTable:
            s = s.ExtSubTable if lookup.LookupType == 7 else s
            kind = type(s).__name__
            if kind == "SingleSubst":
                rules += [([a], b) for a, b in s.mapping.items()]
            elif kind == "LigatureSubst":
                rules += [([a] + x.Component, x.LigGlyph) for a, L in s.ligatures.items() for x in L]
            elif kind == "MultipleSubst":
                rules += [([a], b[0]) for a, b in s.mapping.items() if len(b) == 1]
    for _ in range(8):
        more = False
        for a, b in rules:
            if b not in G and all(x in G for x in a):
                G[b], more = "".join(G[x] for x in a), True
        if not more:
            break
    # Noto draws some letters in parts: the part named after a letter stands for it, the strokes around it for nothing
    for g in t.getGlyphOrder():
        if g not in G and (m := re.match(r"(?:base\.|kahair|shorthair)?(?:uni)?(17[89ABCD][0-9A-F])(?:\.\w+)*$", g)):
            G[g] = chr(int(m[1], 16))
        elif g not in G and re.match(r"(topout|rovoloop|katop|votop|topcurl|hairconnected|ac\.below)(\.|$)", g):
            G[g] = ""
    ids = {g: i for i, g in enumerate(t.getGlyphOrder())}
    return {ids[g]: s for g, s in G.items() if g in ids}


CONS = [chr(c) for c in range(0x1780, 0x17A3)]
VOWELS = [chr(c) for c in range(0x17B6, 0x17C6)]
HALVES = {"\u17be": ("\u17c1", "\u17be"), "\u17bf": ("\u17c1", "\u17bf"), "\u17c0": ("\u17c1", "\u17c0"), "\u17c4": ("\u17c1", "\u17b6"), "\u17c5": ("\u17c1", "\u17c5")}


def parts(s):
    """a syllable as the pieces that can be drawn apart: ោ is េ and ា"""
    return [p for x in re.findall("\u17d2.|.", s) for p in HALVES.get(x, (x,))]


def joined(P):
    """pieces of one glyph as letters in written order"""
    base = [p for p in P if "\u1780" <= p <= "\u17b3"]
    below = sorted((p for p in P if p[0] == "\u17d2"), key=lambda p: p == "\u17d2\u179a")
    vowel = "".join(p for p in P if "\u17b6" <= p <= "\u17c5" and len(p) == 1)
    if base and "\u17c1" in vowel and len(vowel) == 2:
        vowel = next((v for v, h in HALVES.items() if set(h) == set(vowel)), vowel)
    return "".join(base + below) + vowel + "".join(p for p in P if "\u17c6" <= p <= "\u17d1")


def shaped(b, G, r):
    """what the font really draws for every kind of syllable, as Word does it. A glyph that stands alone for a whole syllable is that syllable; where all
    glyphs but one are known, the last one is what is left. This corrects letters(), which can't see through every rule"""
    import uharfbuzz as hb

    font = hb.Font(hb.Face(b))
    # the same font for a program that knows no Khmer (older InDesign): old fonts join the letters as they are typed, by rules of their own
    simple, every = hb.Font(hb.Face(b.replace(b"khmr", b"latn"))), {k: True for k in ("liga", "clig", "calt", "ccmp", "rlig", "pref", "blwf", "abvf", "pstf", "pres", "blws", "abvs", "psts")}

    def shape(s, plain=False):
        buf = hb.Buffer()
        buf.add_str(s)
        buf.guess_segment_properties()
        if plain:
            buf.script = "Latn"
        hb.shape(*((simple, buf, every) if plain else (font, buf)))
        return [i.codepoint for i in buf.glyph_infos if r.hash(i.codepoint)]  # some fonts leave an empty glyph for the joining sign

    ro, some = "\u17d2\u179a", "\u1780\u179f\u178f\u1798\u1789\u1794\u1796"
    words = [c + v for c in CONS for v in ["", *VOWELS, "\u17c6", "\u17b6\u17c6", "\u17cb", "\u17b6\u17cb"]] + [c + ro + v for c in CONS for v in ["", *VOWELS]]
    words += [c + "\u17d2" + k + v for c in some for k in CONS if k != "\u179a" for v in ["", *VOWELS]] + [c + "\u17d2" + k + v for c in CONS if c not in some for k in "\u1780\u1789\u178f\u1798" for v in ("", "\u17b6", "\u17c4")]
    words += [c + "\u17d2" + k + ro + v for c in "\u179f\u1793" for k in "\u178f\u1791" for v in ["", *VOWELS]]
    drawn = [(parts(w), shape(w)) for w in words]
    votes = collections.defaultdict(collections.Counter)
    for P, L in drawn:
        if len(L) == 1:
            votes[L[0]][tuple(P)] += 100
    for _ in range(3):
        known = {g: c.most_common(1)[0][0] for g, c in votes.items()}
        fresh = collections.defaultdict(collections.Counter)
        for P, L in drawn:
            new = [g for g in L if g not in known]
            if len(new) == 1:
                left = list(P)
                try:
                    for g in L:
                        for p in known.get(g, ()):
                            left.remove(p)
                except ValueError:
                    continue
                fresh[new[0]][tuple(left)] += 1
        if not fresh:
            break
        votes.update(fresh)
    out, sure = dict(G), set()
    for g, c in votes.items():
        P, n = c.most_common(1)[0]
        if n * 2 > sum(c.values()):
            out[g] = joined(P)
            sure.add(g)
    # shapes that only the simple route draws: what is left of the syllable when the other glyphs in it are known
    usual, extra = {g for _, L in drawn for g in L}, collections.defaultdict(collections.Counter)
    for w in words:
        if any(v in w for v in HALVES):
            continue
        L, left = shape(w, True), re.findall("\u17d2.|.", w)
        new = [g for g in L if g not in usual]
        if len(new) != 1 or len(L) >= len(left):
            continue
        try:
            for g in L:
                for p in re.findall("\u17d2.|.", out.get(g, "?")) if g != new[0] else ():
                    left.remove(p)
        except ValueError:
            continue
        extra[new[0]][joined(left)] += 1
    for g, c in extra.items():
        s, n = c.most_common(1)[0]
        if n * 2 > sum(c.values()):
            out[g] = s
            sure.add(g)
    return out, sure


def read(f):
    """the outlines of one font file with their letters, or None"""
    b = open(f, "rb").read()
    if b[:4] not in (b"\0\1\0\0", b"true"):
        return None
    try:
        t = TTFont(f, lazy=True)
        if "glyf" not in t or not any(0x1780 <= c <= 0x17B3 for c in t.getBestCmap() or {}):
            return None
        r = Outlines(b)
        G, sure = shaped(b, letters(t), r)
    except Exception as e:
        print("left out", os.path.basename(f), e)
        return None
    out = set()
    for g, s in G.items():
        s = re.sub("[\u25cc\u200b-\u200d]", "", s)
        if (KHMER.search(s) or not G[g]) and not re.search("[\u17a3\u17a4\u17b4\u17b5]", s) and (h := r.hash(g)):
            out.add((h, r.built.get(g, 0), s, 20 if g in sure and G[g] else 1))  # seen in a syllable counts for more than a guess
    return out


# the same outline can stand for two letters: pdf-khmer.ts tells them apart by what is around, from the first of these
FIRST = ["ី", "ា", "ុ", "្ត", "ព", "ពា", "ពោ"]


def pick(c):
    return next((s for s in FIRST if s in c), None) or max((s for s in sorted(c) if s), key=lambda s: c[s], default="")


def packed(T, at):
    out, last, H = bytearray(), 0, sorted(T)
    for h in H:  # the step from the number before, seven bits at a time
        d, last = h - last, h
        while d > 127:
            out.append(d & 127 | 128)
            d >>= 7
        out.append(d)
    return struct.pack("<II", len(H), len(out)) + bytes(at[T[h]] & 255 for h in H) + bytes(at[T[h]] >> 8 for h in H) + bytes(out)


def save(T, way, names):
    at, text = {s: i for i, s in enumerate(names)}, "\n".join(names).encode("utf-8")
    data = struct.pack("<I", len(text)) + text + packed(T, at) + packed(way, at)
    open(OUT, "wb").write(data)
    return len(data) // 1024


def load():
    d = open(OUT, "rb").read()
    p = 4 + struct.unpack("<I", d[:4])[0]
    names, lists = d[4:p].decode("utf-8").split("\n"), []
    for _ in range(2):
        n, size = struct.unpack("<II", d[p:p + 8])
        low, high, q, h, T = p + 8, p + 8 + n, p + 8 + 2 * n, 0, {}
        p = q + size
        for i in range(n):
            shift = 0
            while d[q] & 128:
                h, shift, q = h + ((d[q] & 127) << shift), shift + 7, q + 1
            h, q = h + (d[q] << shift), q + 1
            T[h] = names[d[low + i] | d[high + i] << 8]
        lists.append(T)
    return names, *lists


def add(files):
    """only exact outlines: a way to build one also fits letters of other fonts, and a rare sign would take the place of a common one there"""
    names, T, way = load()
    votes = collections.defaultdict(collections.Counter)
    for f in files:
        for h, w, s, n in read(f) or ():
            old = T.get(h) or way.get(w)
            # one outline can be a letter alone and a part of a bigger group (ន and នៅ): what the list says stays
            if s and h not in T and (old is None or not (set(old) <= set(s) or set(s) <= set(old))):
                votes[h][s] += n
    fresh = {h: pick(c) for h, c in votes.items()}
    names += sorted(set(fresh.values()) - set(names))
    kb = save({**fresh, **T}, way, names)
    print(len(fresh), "outlines added,", kb, "KB")


def main():
    if sys.argv[1:2] == ["--add"]:
        return add(sys.argv[2:])
    files = {}
    for f in sorted(x for d in sys.argv[1:] for x in glob.glob(os.path.join(d, "**", "*.[tT][tT][fF]"), recursive=True)):
        files.setdefault(hashlib.md5(open(f, "rb").read()).digest(), f)
    with multiprocessing.Pool(max(1, (os.cpu_count() or 2) // 2)) as pool:
        got = [x for x in pool.map(read, files.values(), 8) if x]
    votes, ways = collections.defaultdict(collections.Counter), collections.defaultdict(collections.Counter)
    for x in got:
        for h, w, s, n in x:
            votes[h][s] += n
            ways[w][s] += n
    fonts = len(got)
    T = {h: pick(c) for h, c in votes.items()}
    way = {w: pick(c) for w, c in ways.items() if w and c[pick(c)] >= 0.9 * sum(c.values())}
    built = {h: w for x in got for h, w, *_ in x}
    T = {h: s for h, s in T.items() if way.get(built[h]) != s}
    names = [s for s, _ in collections.Counter([*T.values(), *way.values()]).most_common()]
    kb = save(T, way, names)
    print(fonts, "fonts,", len(T), "outlines and", len(way), "ways to build one,", len(names), "groups of letters,", kb, "KB")


if __name__ == "__main__":
    main()
