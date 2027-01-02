"""Corrects public/assets/khmer-shapes.dat where one glyph holds a whole syllable but the font's own rules only name its letter.

Many fonts (the Kh- and NiDA families, one version of Khmer OS, Khmer Muol) swap ស for a glyph that shows ស្រោ. shapes.py can only call that "ស".
Such a glyph is much wider than its letter, and it is drawn with exact copies of its parts (េ, ្រ, សា), so the parts tell what it is.
What no part explains comes from a font that numbers its glyphs the same way, or from HAND, read from the drawn glyphs.

    python tools/khmer/parts.py <.ttf files or folders>

Needs fontTools and uharfbuzz, like shapes.py.
"""
import collections, glob, hashlib, multiprocessing, os, re, sys
from fontTools.ttLib import TTFont
import shapes as S

ALONE = re.compile("[\u1780-\u17a2](\u17d2[\u1780-\u17a2])*[\u17b7-\u17bd\u17c6-\u17d1]*")
TWO = {frozenset("េា"): "ោ", frozenset("េី"): "ើ", frozenset("េៅ"): "ៅ"}
# number of glyphs in the font -> glyph number -> what is drawn there
OS = {380: "ក្រ", 381: "ង្រ", 438: "ង្រេ", 519: "ខៅ", 520: "គៅ", 533: "តៅ", 538: "បៅ", 540: "ពៅ", 541: "ភៅ", 549: "សៅ", 551: "ឡៅ", 559: "ញៅ", 650: "ក្រា", 651: "ង្រា", 689: "ង្រោ"}
HAND = {694: OS, 696: OS, 695: OS, 760: OS, 591: {319: "ញា", 321: "ញៅ"}, 593: {319: "ញា", 321: "ញៅ"}, 757: {665: "មោ", 674: "ឡោ", 675: "អោ", 710: "ឡៅ", 711: "អៅ"}, 759: {675: "អោ"},
        738: {623: "មោ", 695: "ញ្រេ", 696: "ញ្រែ", 710: "ញ្រៃ", 721: "ង្រេ", 730: "ក្រៅ", 731: "គ្រៅ", 732: "ច្រៅ", 734: "ត្រៅ", 735: "ប្រៅ"}}


def strokes(t, n):
    """the closed lines a glyph is drawn with"""
    c, ends, f = t["glyf"][n].getCoordinates(t["glyf"])
    out, a = [], 0
    for z in ends:
        if z - a > 1:
            out.append([(*c[i], f[i] & 1) for i in range(a, z + 1)])
        a = z + 1
    return out


def moved(line, dx, dy):
    return [(x + dx, y + dy, f) for x, y, f in line]


def same(p, q):
    return len(p) == len(q) and all(a[2] == b[2] and abs(a[0] - b[0]) < 7 and abs(a[1] - b[1]) < 7 for a, b in zip(p, q))


def written(parts):
    """the parts of a syllable in the order they are typed, or None"""
    base = below = shift = vowel = sign = ""
    for x in re.findall("\u17d2.|.", "".join(parts)):
        if x[0] == "\u17d2":
            below = below + x if x[1] == "\u179a" else x + below
        elif "\u1780" <= x <= "\u17a2":
            base += x
        elif x in "\u17c9\u17ca":
            shift += x
        elif "\u17b6" <= x <= "\u17c5":
            vowel += x
        else:
            sign += x
    vowel = vowel if len(vowel) < 2 else TWO.get(frozenset(vowel))
    return None if len(base) != 1 or vowel is None else base + below + shift + vowel + sign


def read(f):
    """the glyphs of a font that are too wide for their names: (number of glyphs, [(glyph, outline, build, name now, name by parts, parts)])"""
    try:
        b, t = open(f, "rb").read(), TTFont(f)
        cm = t.getBestCmap() or {}
        if "glyf" not in t or 0x1780 not in cm or "fvar" in t:
            return None
        names, T, way = S.load()
        r = S.Outlines(b)
        G, sure = S.shaped(b, S.letters(t), r)
    except Exception as e:
        print("left out", os.path.basename(f), e)
        return None
    order, step = t.getGlyphOrder(), lambda n: t["hmtx"][n][0]
    own, plain = {t.getGlyphID(n) for n in cm.values()}, lambda s: step(cm[ord(s[0])]) if ord(s[0]) in cm else 0
    odd = lambda g, s: g not in own and ALONE.fullmatch(s) and plain(s) and step(order[g]) > plain(s) * 1.3 and "\u17d2\u179a" not in s and "\u17d2\u1799" not in s
    known = [(sorted(L, key=len, reverse=True), s) for g, s in G.items() if (g in sure or g in own) and re.search("[\u1780-\u17d2]", s) and not odd(g, s) and (L := strokes(t, order[g]))]
    known.sort(key=lambda p: -sum(map(len, p[0])))
    out = []
    for g in range(len(order)):
        s = T.get(r.hash(g)) or way.get(r.built.get(g, 0)) or G.get(g, "")
        if not s or not odd(g, s) or not (left := strokes(t, order[g])):
            continue
        parts = []
        while left and (hit := next(filter(None, (found(left, L, x) for L, x in known)), None)):
            parts.append(hit[1])
            left = [line for i, line in enumerate(left) if i not in hit[0]]
        out.append((g, r.hash(g), r.built.get(g, 0), s, None if left else written(parts), parts))
    return len(order), out


def found(left, lines, name):
    """which lines of a glyph are a copy of this part"""
    for i, line in enumerate(left):
        dx, dy = line[0][0] - lines[0][0][0], line[0][1] - lines[0][0][1]
        if not same(line, moved(lines[0], dx, dy)):
            continue
        use = [i]
        for q in lines[1:]:
            k = next((k for k, p in enumerate(left) if k not in use and same(p, moved(q, dx, dy))), None)
            if k is None:
                break
            use.append(k)
        else:
            return use, name
    return None


def bare(s):
    return collections.Counter(re.sub("\u17d2", "", s.replace("ឤ", "អា").replace("ោ", "េា").replace("ើ", "េី").replace("ៅ", "េា")))


def main():
    files = {}
    for a in sys.argv[1:]:
        for f in sorted(glob.glob(os.path.join(a, "**", "*.[tT][tT][fF]"), recursive=True)) if os.path.isdir(a) else [a]:
            files.setdefault(hashlib.md5(open(f, "rb").read()).digest(), f)
    with multiprocessing.Pool(max(1, (os.cpu_count() or 2) // 2)) as pool:
        got = [x for x in pool.imap_unordered(read, files.values(), 4) if x]
    kin, votes, ways = collections.defaultdict(collections.Counter), collections.defaultdict(collections.Counter), collections.defaultdict(collections.Counter)
    for n, L in got:
        for g, *_, s, parts in L:
            if s:
                kin[n, g][s] += 1
    open_ = 0
    for n, L in got:
        for g, h, w, old, s, parts in L:
            if not s:
                like = kin.get((n, g)) or (kin.get((757, g)) if n == 551 else None)
                near = like and like.most_common(1)[0][0]
                s = near if near and not bare("".join(parts).replace("ៅ", "ា")) - bare(near) else HAND.get(n, {}).get(g)
            if s:
                votes[h][s] += 1
                ways[w, old][s] += 1
            else:
                open_ += 1
    names, T, way = S.load()
    T.update((h, c.most_common(1)[0][0]) for h, c in votes.items() if h)
    for (w, old), c in ways.items():
        if w and way.get(w) == old and len(c) == 1:
            way[w] = next(iter(c))
    names += sorted({*T.values(), *way.values()} - set(names))
    print(len(got), "fonts,", len(votes), "outlines corrected,", open_, "glyphs left open,", S.save(T, way, names), "KB")


if __name__ == "__main__":
    main()
