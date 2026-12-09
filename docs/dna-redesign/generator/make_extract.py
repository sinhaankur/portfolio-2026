"""Write tpl_extract.html — How DNA works: understand it, extract it, use it (interactive, auto-playing)."""
import sys
sys.path.insert(0, ".")
from build import CHR

EB = "%%EYEBROW%%"


def link(text, url):
    ext = url.startswith("http")
    tgt = ' target="_blank" rel="noopener"' if ext else ""
    ic = "%%I:arrowur:13:ACCINK%%" if ext else "%%I:arrowr:13:ACCINK%%"
    cls = "nudge" if ext else "nudge-r"
    return f'<a href="{url}"{tgt} class="{cls}" style="%%LINK%%; min-height: 32px">{text}{ic}</a>'


def stage(inner, h=300):
    return f'<div style="position: relative; width: 560px; max-width: 100%; height: {h}px; margin: 0 auto">{inner}</div>'


# ---------------------------------------------------------------- 01 · Understand: seven zoom stops
def z_you():
    dots = []
    for i in range(240):
        r, c = divmod(i, 24)
        d = 80 + c * 10 + r * 18
        if i == 131:
            dots.append('<span style="position: relative; width: 10px; height: 10px">'
                        '<span class="pulse" style="position: absolute; left: -6px; top: -6px; width: 22px; height: 22px; border-radius: 50%; border: 1px solid %%ACC%%; box-sizing: border-box"></span>'
                        f'<span class="pop" style="position: absolute; inset: 0; border-radius: 50%; background: %%ACC%%; animation-delay: {d}ms"></span></span>')
        elif (i * 37 + 11) % 100 < 16:
            dots.append(f'<span class="pop" style="width: 10px; height: 10px; border-radius: 50%; background: %%INK2%%; animation-delay: {d}ms"></span>')
        else:
            dots.append(f'<span class="pop" style="width: 10px; height: 10px; border-radius: 50%; border: 1.5px solid %%LINE2%%; box-sizing: border-box; animation-delay: {d}ms"></span>')
    grid = ('<div aria-hidden="true" style="display: grid; grid-template-columns: repeat(24, minmax(0, 1fr)); row-gap: 12px; justify-items: center; padding: 18px 4px 0">'
            + "".join(dots) + '</div>')
    legend = ('<div style="position: absolute; left: 0; right: 0; bottom: 6px; display: flex; justify-content: center; gap: 8px 22px; flex-wrap: wrap; font-size: 12px; color: %%INK2%%">'
              '<span style="display: inline-flex; align-items: center; gap: 8px"><span style="width: 10px; height: 10px; border-radius: 50%; border: 1.5px solid %%LINE2%%; box-sizing: border-box"></span>Red blood cell · no nucleus, no DNA</span>'
              '<span style="display: inline-flex; align-items: center; gap: 8px"><span style="width: 10px; height: 10px; border-radius: 50%; background: %%INK2%%"></span>Cell with a nucleus</span>'
              '<span style="display: inline-flex; align-items: center; gap: 8px"><span style="width: 10px; height: 10px; border-radius: 50%; background: %%ACC%%"></span>The one we follow</span></div>')
    return stage(grid + legend)


def z_cell():
    parts = [
        '<div class="pop" style="position: absolute; left: 50%; top: 150px; width: 250px; height: 250px; margin: -125px 0 0 -125px; border-radius: 50%; border: 1.5px solid %%INK2%%; background: %%FILL2%%; box-sizing: border-box"></div>',
        '<span aria-hidden="true" style="position: absolute; left: calc(50% - 84px); top: 186px; width: 30px; height: 13px; border-radius: 7px; border: 1px solid %%LINE2%%; transform: rotate(-22deg)"></span>',
        '<span aria-hidden="true" style="position: absolute; left: calc(50% - 30px); top: 214px; width: 26px; height: 12px; border-radius: 6px; border: 1px solid %%LINE2%%; transform: rotate(12deg)"></span>',
        '<span aria-hidden="true" style="position: absolute; left: calc(50% - 90px); top: 112px; width: 24px; height: 11px; border-radius: 6px; border: 1px solid %%LINE2%%; transform: rotate(30deg)"></span>',
        '<span class="pulse" style="position: absolute; left: calc(50% + 12px); top: 124px; width: 100px; height: 100px; margin: -50px 0 0 -50px; border-radius: 50%; border: 1px solid %%ACC%%; box-sizing: border-box"></span>',
        '<div class="pop" style="position: absolute; left: calc(50% + 12px); top: 124px; width: 100px; height: 100px; margin: -50px 0 0 -50px; border-radius: 50%; border: 1.5px solid %%ACC%%; background: %%BG%%; box-sizing: border-box; animation-delay: 220ms"></div>',
        '<svg aria-hidden="true" viewBox="0 0 100 100" style="position: absolute; left: calc(50% - 28px); top: 84px; width: 80px; height: 80px; overflow: visible; fill: none; stroke: %%INK2%%; stroke-width: 1.4; stroke-linecap: round">'
        '<path class="unfurl" style="animation-delay: 500ms" d="M18 52 C 28 30, 40 72, 50 46 S 70 28, 82 54"></path>'
        '<path class="unfurl" style="animation-delay: 700ms" d="M26 72 C 38 60, 54 84, 72 68"></path>'
        '<path class="unfurl" style="animation-delay: 900ms" d="M28 30 C 40 22, 52 40, 68 28"></path></svg>',
        # nucleus label
        '<span aria-hidden="true" style="position: absolute; left: calc(50% + 64px); top: 124px; width: 78px; border-top: 1px solid %%LINE2%%"></span>',
        '<div style="position: absolute; left: calc(50% + 148px); top: 112px; width: 132px; display: flex; flex-direction: column; gap: 2px"><span style="font-size: 14px; font-weight: 500">Nucleus</span><span style="font-size: 12px; line-height: 1.45; color: %%INK2%%">where your DNA is kept</span></div>',
        # membrane label
        '<span aria-hidden="true" style="position: absolute; left: calc(50% - 146px); top: 214px; width: 40px; border-top: 1px solid %%LINE2%%"></span>',
        '<div style="position: absolute; right: calc(50% + 150px); top: 200px; width: 130px; display: flex; flex-direction: column; gap: 2px; text-align: right"><span style="font-size: 14px; font-weight: 500">Membrane</span><span style="font-size: 12px; line-height: 1.45; color: %%INK2%%">a fatty skin — soap dissolves it</span></div>',
    ]
    return stage("".join(parts))


def z_nucleus():
    Y = ("Y", 57, 10)
    by = {n: (n, l, c) for n, l, c in CHR}

    def capsule(l, c, color, delay):
        h = round(l * 0.40)
        p = max(4, round(c * 0.40) - 1)
        return (f'<span class="pop" style="display: flex; flex-direction: column; gap: 2px; width: 6px; height: {h}px; animation-delay: {delay}ms">'
                f'<span style="height: {p}px; flex: none; border-radius: 3px; background: {color}"></span>'
                f'<span style="flex: 1; border-radius: 3px; background: {color}"></span></span>')

    def pair(label, a, b, color, delay):
        return (f'<div style="display: flex; flex-direction: column; align-items: center; gap: 6px">'
                f'<div style="display: flex; align-items: flex-end; gap: 3px">{capsule(a[1], a[2], color, delay)}{capsule(b[1], b[2], color, delay + 40)}</div>'
                f'<span style="font-family: %%MONO%%; font-size: 10px; color: {"%%ACCINK%%" if color == "%%ACC%%" else "%%MUTED%%"}">{label}</span></div>')

    row1 = "".join(pair(str(i), by[str(i)], by[str(i)], "%%ACC%%" if i == 2 else "%%MUTED%%", 60 + i * 30) for i in range(1, 13))
    row2 = "".join(pair(str(i), by[str(i)], by[str(i)], "%%MUTED%%", 60 + i * 30) for i in range(13, 23))
    row2 += pair("X · Y", by["X"], Y, "%%MUTED%%", 760)
    body = ('<div aria-hidden="true" style="display: flex; flex-direction: column; align-items: center; gap: 22px; padding-top: 22px">'
            f'<div style="display: flex; align-items: flex-end; gap: 14px">{row1}</div>'
            f'<div style="display: flex; align-items: flex-end; gap: 14px">{row2}</div></div>'
            '<p style="position: absolute; left: 0; right: 0; bottom: 4px; margin: 0; text-align: center; font-size: 12px; color: %%INK2%%">One of each pair came from each parent. Pair 2, in amber, holds the marker we follow.</p>')
    return stage(body)


def z_chrom():
    L, C, M = 242, 93, 135.9
    x0, w = 6.0, 88.0
    cen = x0 + w * C / L
    mk = x0 + w * M / L
    ticks = "".join(
        f'<span style="position: absolute; left: {x0 + w * mb / L:.2f}%; top: 128px; height: 5px; border-left: 1px solid %%LINE2%%"></span>'
        f'<span style="position: absolute; left: {x0 + w * mb / L:.2f}%; top: 136px; transform: translateX(-50%); font-family: %%MONO%%; font-size: 10px; color: %%MUTED%%; white-space: nowrap">{lab}</span>'
        for mb, lab in ((0, "0"), (100, "100 Mb"), (200, "200 Mb")))
    parts = [
        f'<span style="position: absolute; left: {x0}%; top: 74px; {EB}">p arm</span>',
        f'<span style="position: absolute; left: {cen:.2f}%; top: 74px; transform: translateX(-50%); {EB}">centromere</span>',
        f'<span style="position: absolute; right: {100 - x0 - w}%; top: 74px; {EB}">q arm</span>',
        f'<div class="fill" style="position: absolute; left: {x0}%; top: 96px; width: calc({w * C / L:.2f}% - 3px); height: 26px; border-radius: 13px; background: %%FILL2%%; border: 1px solid %%LINE2%%; box-sizing: border-box"></div>',
        f'<div class="fill" style="position: absolute; left: calc({cen:.2f}% + 3px); top: 96px; width: calc({w * (L - C) / L:.2f}% - 3px); height: 26px; border-radius: 13px; background: %%FILL2%%; border: 1px solid %%LINE2%%; box-sizing: border-box; animation-delay: .5s"></div>',
        ticks,
        f'<span style="position: absolute; left: {mk:.2f}%; top: 84px; height: 50px; margin-left: -1px; border-left: 2px solid %%ACC%%"></span>',
        f'<span class="pulse" style="position: absolute; left: {mk:.2f}%; top: 109px; width: 26px; height: 26px; margin: -13px 0 0 -13px; border-radius: 50%; border: 1px solid %%ACC%%; box-sizing: border-box"></span>',
        f'<span class="pop" style="position: absolute; left: {mk:.2f}%; top: 109px; width: 12px; height: 12px; margin: -6px 0 0 -6px; border-radius: 50%; background: %%ACC%%; animation-delay: 900ms"></span>',
        f'<div style="position: absolute; left: {mk:.2f}%; top: 24px; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 2px; white-space: nowrap"><span style="font-family: %%MONO%%; font-size: 12px; color: %%INK%%">rs4988235</span><span style="font-size: 12px; color: %%INK2%%">near the lactase gene</span></div>',
        f'<svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" style="position: absolute; left: 0; top: 154px; width: 100%; height: 50px; overflow: visible; fill: none; stroke: %%LINE2%%; stroke-width: 1">'
        f'<path vector-effect="non-scaling-stroke" d="M {mk:.2f} 0 L 14 100"></path><path vector-effect="non-scaling-stroke" d="M {mk:.2f} 0 L 86 100"></path></svg>',
        '<div style="position: absolute; left: 14%; right: 14%; top: 204px; height: 76px; border: 1px dashed %%LINE2%%; border-radius: 14px; display: flex; align-items: center; justify-content: center; padding: 0 18px; text-align: center; font-size: 13px; line-height: 1.5; color: %%INK2%%">Zoom in anywhere and you find letters. A chip reads roughly one in every 5,000 of them.</div>',
    ]
    return stage("".join(parts))


def z_helix():
    return stage(
        '<div style="position: absolute; left: 0; right: 0; top: 30px">%%DRIFT:240:1%%</div>'
        '<div style="position: absolute; left: 0; right: 0; top: 214px; display: flex; justify-content: center; gap: 10px; flex-wrap: wrap">'
        '<span style="%%CHIP%%; height: 32px; padding: 0 14px; font-size: 12px; color: %%INK%%">A — T</span>'
        '<span style="%%CHIP%%; height: 32px; padding: 0 14px; font-size: 12px; color: %%INK%%">G — C</span>'
        '<span style="%%CHIP%%; height: 32px; padding: 0 14px; font-size: 12px">≈ 2 nm wide</span>'
        '<span style="%%CHIP%%; height: 32px; padding: 0 14px; font-size: 12px; color: %%ACCINK%%; border-color: %%ACC%%">amber = being read</span></div>')


def z_position():
    def row(label, sign, letter, delay):
        cells = []
        for k in range(13):
            if k == 6:
                cells.append(f'<span class="pop" style="width: 24px; height: 28px; border-radius: 7px; background: %%ACCSOFT%%; border: 1px solid %%ACC%%; box-sizing: border-box; display: flex; align-items: center; justify-content: center; font-family: %%MONO%%; font-size: 14px; font-weight: 500; color: %%INK%%; animation-delay: {delay}ms">{letter}</span>')
            else:
                cells.append('<span style="width: 24px; height: 28px; display: flex; align-items: center; justify-content: center; font-family: %%MONO%%; font-size: 14px; color: %%MUTED%%">·</span>')
        return (f'<div style="display: flex; align-items: center; gap: 12px"><span style="width: 128px; flex: none; font-size: 12px; color: %%INK2%%">{label} <span style="font-family: %%MONO%%; color: %%INK%%">{sign}</span></span>'
                f'<div style="display: flex; gap: 2px">{"".join(cells)}</div></div>')
    rows = ('<div style="display: flex; flex-direction: column; gap: 4px">' + row("Copy 1 · strand", "+", "A", 200) + row("Copy 1 · strand", "−", "T", 300) + '</div>'
            '<div style="display: flex; flex-direction: column; gap: 4px">' + row("Copy 2 · strand", "+", "G", 400) + row("Copy 2 · strand", "−", "C", 500) + '</div>')
    out = ('<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px">'
           '<div style="border: 1px solid %%LINE%%; border-radius: 12px; background: %%BG%%; padding: 10px 12px; display: flex; flex-direction: column; gap: 2px"><span style="' + EB + '">Your file · + strands</span><span style="font-family: %%MONO%%; font-size: 18px; color: %%INK%%">AG</span></div>'
           '<div style="border: 1px solid %%LINE%%; border-radius: 12px; background: %%BG%%; padding: 10px 12px; display: flex; flex-direction: column; gap: 2px"><span style="' + EB + '">Lactase papers · − strands</span><span style="font-family: %%MONO%%; font-size: 18px; color: %%INK%%">C/T <span style="font-size: 12px; color: %%MUTED%%">(−13910)</span></span></div></div>')
    return stage(f'<div style="display: flex; flex-direction: column; gap: 18px; padding-top: 14px">{rows}{out}</div>')


def z_line():
    fields = [('"rs4988235"', "Name", "its catalogue ID in dbSNP, the public SNP database"),
              ('"2"', "Chromosome", "which of the 23 pairs"),
              ('"136608646"', "Position", "letters from the start of chromosome 2 on the GRCh37 map (the newer GRCh38 map says 135,851,076)"),
              ('"AG"', "Your two letters", "one per copy, in no particular order")]
    line = ('<div style="border: 1px solid %%LINE%%; border-radius: 14px; background: %%BG%%; padding: 14px 18px; font-family: %%MONO%%; font-size: 17px; color: %%INK%%; white-space: nowrap; overflow: hidden">'
            '<span style="color: %%MUTED%%">RSID,CHROMOSOME,POSITION,RESULT</span><br>'
            '<span class="tick" style="display: inline-block; animation-delay: 200ms">"rs4988235","2","136608646","<span style="color: %%ACCINK%%">AG</span>"</span></div>')
    rows = "".join(
        f'<div class="tick" style="display: grid; grid-template-columns: 112px minmax(0, 1fr); gap: 14px; align-items: baseline; padding: 7px 0; border-top: 1px solid %%LINE%%; animation-delay: {400 + i * 140}ms">'
        f'<span style="font-family: %%MONO%%; font-size: 12px; color: %%ACCINK%%">{f}</span>'
        f'<span style="font-size: 12px; line-height: 1.45; color: %%INK2%%"><b style="font-weight: 500; color: %%INK%%">{t}</b> — {d}</span></div>'
        for i, (f, t, d) in enumerate(fields))
    return stage(f'<div style="display: flex; flex-direction: column; gap: 12px; padding-top: 6px">{line}<div>{rows}</div></div>')


ZOOM = [
    ("You", "Whole body", z_you, "≈ 30 trillion",
     "human cells in an adult body. Most are red blood cells, which have no nucleus — and so no DNA.",
     [("Sender, Fuchs &amp; Milo 2016", "https://doi.org/10.1371/journal.pbio.1002533")]),
    ("A cell", "One cell", z_cell, "1 nucleus",
     "holding two copies of your genome, one from each parent. Nearly every cell that has a nucleus carries the same DNA.", []),
    ("The nucleus", "One nucleus", z_nucleus, "46",
     "chromosomes in 23 pairs. Stretched end to end, one cell's DNA would run about 2 metres.", []),
    ("Chromosome 2", "One chromosome", z_chrom, "≈ 242 million",
     "letter pairs on chromosome 2. The marker we follow, rs4988235, sits about 136 million letters in.", []),
    ("The helix", "≈ 2 nm wide", z_helix, "10.5",
     "letter pairs per turn. A always faces T and G faces C, so one strand predicts the other.",
     [("Watson &amp; Crick 1953", "https://doi.org/10.1038/171737a0")]),
    ("One position", "One position", z_position, "2 × 2",
     "two copies, each with two strands. Which strand you read changes the letters you write down, not the DNA.",
     [("UCSC · the −13910 strand", "https://genome.ucsc.edu/training/education/lactase.html")]),
    ("One line", "One line of text", z_line, "≈ 600,000",
     "lines like this in a typical consumer file — about one marker for every 5,000 letters of your genome.", []),
]
ZSUB = ["30 trillion cells", "one nucleus", "46 chromosomes", "242 million letter pairs", "two strands, paired", "two copies, two strands", "what your file records"]


def zoom_block(i):
    title, scale, fn, fact, text, links = ZOOM[i]
    lk = "".join(" " + link(t, u) for t, u in links)
    return (f'<sc-if value="{{{{ z{i} }}}}" hint-placeholder-val="{{{{ {"true" if i == 0 else "false"} }}}}">'
            f'<div class="rise" style="%%CARD%%; padding: 24px 28px 26px; display: flex; flex-direction: column; gap: 18px; min-height: 548px">'
            f'<div style="display: flex; justify-content: space-between; align-items: center; gap: 12px"><span style="{EB}; color: %%INK%%">Stop {i + 1} · {title}</span><span style="%%CHIP%%">{scale}</span></div>'
            f'<div style="flex: 1; display: flex; align-items: center; overflow: hidden">{fn()}</div>'
            f'<div style="border-top: 1px solid %%LINE%%; padding-top: 18px; display: flex; gap: 8px 22px; align-items: baseline; flex-wrap: wrap">'
            f'<span style="%%H%%; font-size: 40px; line-height: 1; white-space: nowrap">{fact}</span>'
            f'<p style="%%P%%; flex: 1 1 300px; font-size: 15px">{text}{lk}</p></div>'
            f'</div></sc-if>')


# ---------------------------------------------------------------- 02 · Extract: nine steps
def tube(x, top, h, liquid_html, w=76):
    return (f'<div style="position: absolute; left: calc({x} - {w // 2}px); top: {top}px; width: {w}px; height: {h}px; border: 1.5px solid %%INK2%%; border-top: 0; border-radius: 0 0 {w // 2}px {w // 2}px; box-sizing: border-box; overflow: hidden">{liquid_html}</div>'
            f'<span style="position: absolute; left: calc({x} - {w // 2 + 8}px); top: {top - 18}px; width: {w + 16}px; height: 18px; border-radius: 6px; background: %%INK%%"></span>')


def label(x, top, title, sub, width=220, align="left"):
    pos = f"left: {x}" if align == "left" else f"right: {x}"
    return (f'<div style="position: absolute; {pos}; top: {top}px; width: {width}px; display: flex; flex-direction: column; gap: 3px; text-align: {align}">'
            f'<span style="font-size: 14px; font-weight: 500; color: %%INK%%">{title}</span><span style="font-size: 12px; line-height: 1.45; color: %%INK2%%">{sub}</span></div>')


def e_spit():
    cells = "".join(
        f'<span class="float" style="position: absolute; left: {lx}%; bottom: {by}px; width: {s}px; height: {s}px; border-radius: 50%; '
        f'{"background: %%INK2%%" if wbc else "border: 1.5px solid %%INK2%%; box-sizing: border-box"}; animation-delay: {d}ms"></span>'
        for lx, by, s, wbc, d in ((22, 24, 8, True, 0), (58, 44, 12, False, 800), (36, 70, 8, True, 400), (64, 92, 8, True, 1200),
                                  (28, 108, 12, False, 1600), (50, 18, 8, True, 600)))
    bubbles = "".join(
        f'<span class="bubble" style="position: absolute; left: {lx}%; bottom: 20px; width: 5px; height: 5px; border-radius: 50%; border: 1px solid %%ACC%%; animation-delay: {d}ms"></span>'
        for lx, d in ((30, 0), (62, 1300), (46, 2300)))
    liquid = (f'<div class="fillup" style="position: absolute; left: 0; right: 0; bottom: 0; height: 64%; background: %%ACCSOFT%%; border-top: 1.5px solid %%ACC%%">{cells}{bubbles}</div>')
    marks = "".join(
        f'<span style="position: absolute; left: calc(32% + 44px); top: {t}px; width: 10px; border-top: 1px solid %%LINE2%%"></span>'
        f'<span style="position: absolute; left: calc(32% + 60px); top: {t - 7}px; font-family: %%MONO%%; font-size: 10px; color: %%MUTED%%">{lab}</span>'
        for t, lab in ((196, "1 mL"), (146, "2 mL")))
    legend = ('<div style="position: absolute; left: 54%; top: 168px; display: flex; flex-direction: column; gap: 10px; font-size: 12px; color: %%INK2%%">'
              '<span style="display: inline-flex; align-items: center; gap: 10px"><span style="width: 8px; height: 8px; border-radius: 50%; background: %%INK2%%"></span>White blood cells</span>'
              '<span style="display: inline-flex; align-items: center; gap: 10px"><span style="width: 12px; height: 12px; border-radius: 50%; border: 1.5px solid %%INK2%%; box-sizing: border-box"></span>Cells shed from your cheeks</span></div>')
    return stage(tube("32%", 48, 220, liquid) + marks + label("54%", 70, "≈ 2 mL of saliva", "Every cell floating in it holds a full copy of your DNA.") + legend)


def e_lysis():
    parts = []
    for i, lx in enumerate((14, 32, 50, 68, 86)):
        d = 200 + i * 220
        parts.append(f'<span class="burst" style="position: absolute; left: {lx}%; top: 100px; width: 58px; height: 58px; margin: -29px 0 0 -29px; border-radius: 50%; border: 1.5px solid %%INK2%%; box-sizing: border-box; animation-delay: {d}ms"></span>')
        parts.append(f'<span class="burst" style="position: absolute; left: {lx}%; top: 100px; width: 22px; height: 22px; margin: -11px 0 0 -11px; border-radius: 50%; border: 1.5px solid %%ACC%%; box-sizing: border-box; animation-delay: {d + 200}ms"></span>')
        for j, (dx, dy) in enumerate(((-26, -18), (24, -22), (-20, 24), (28, 18))):
            parts.append(f'<span class="scatter" style="--dx: {dx}px; --dy: {dy}px; position: absolute; left: {lx}%; top: 100px; width: 4px; height: 4px; margin: -2px 0 0 -2px; border-radius: 50%; background: %%MUTED%%; animation-delay: {d + 300 + j * 40}ms"></span>')
        parts.append(f'<svg aria-hidden="true" viewBox="0 0 60 60" style="position: absolute; left: calc({lx}% - 30px); top: 70px; width: 60px; height: 60px; overflow: visible; fill: none; stroke: %%INK%%; stroke-width: 1.5; stroke-linecap: round">'
                     f'<path class="unfurl" style="animation-delay: {d + 600}ms" d="M6 34 C 14 14, 22 50, 30 30 S 46 14, 54 32"></path></svg>')
    parts.append('<div style="position: absolute; left: 0; right: 0; top: 168px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px">'
                 '<div style="border: 1px solid %%LINE%%; border-radius: 12px; background: %%BG%%; padding: 12px 14px; display: flex; flex-direction: column; gap: 4px"><span style="' + EB + '; color: %%INK%%">Detergent</span><span style="font-size: 12px; line-height: 1.45; color: %%INK2%%">Dissolves the fatty membranes of the cell and its nucleus.</span></div>'
                 '<div style="border: 1px solid %%LINE%%; border-radius: 12px; background: %%BG%%; padding: 12px 14px; display: flex; flex-direction: column; gap: 4px"><span style="' + EB + '; color: %%INK%%">Protease</span><span style="font-size: 12px; line-height: 1.45; color: %%INK2%%">Digests proteins, unspooling DNA from its histones.</span></div></div>')
    return stage("".join(parts))


def e_purify():
    threads = "".join(
        f'<svg class="upward" aria-hidden="true" viewBox="0 0 30 60" style="position: absolute; left: calc(32% + {dx}px); top: {top}px; width: 30px; height: 60px; overflow: visible; fill: none; stroke: %%INK%%; stroke-width: 1.4; stroke-linecap: round; animation-delay: {d}ms">'
        f'<path d="M15 58 C 4 44, 26 34, 14 20 S 20 6, 15 2"></path></svg>'
        for dx, top, d in ((-30, 92, 200), (-8, 80, 500), (12, 96, 800), (-20, 112, 1100)))
    liquid = ('<div style="position: absolute; left: 0; right: 0; bottom: 0; height: 44%; background: %%FILL2%%; border-top: 1px solid %%LINE2%%"></div>'
              '<div class="fillup" style="position: absolute; left: 0; right: 0; bottom: 44%; height: 34%; border-top: 1px dashed %%LINE2%%; animation-delay: .1s"></div>')
    return stage(tube("32%", 48, 220, liquid) + threads
                 + label("54%", 64, "Alcohol layer", "DNA won't dissolve in alcohol, so it gathers into pale threads.")
                 + label("54%", 152, "Watery layer", "Salts, sugars and digested protein stay behind.")
                 + '<span style="position: absolute; left: 54%; top: 236px; %%CHIP%%">Washed · dried · redissolved</span>')


def strand(w=40, color="%%INK2%%"):
    return f'<span style="display: block; width: {w}px; height: 5px; border-top: 1.5px solid {color}; border-bottom: 1.5px solid {color}; box-sizing: border-box"></span>'


def e_copy():
    cols = []
    for ci, n in enumerate((1, 2, 4, 8, 16)):
        lx = 10 + ci * 20
        items = "".join(f'<span class="pop" style="display: block; animation-delay: {300 + ci * 420 + k * 20}ms">{strand(36, "%%ACC%%" if (ci == 0) else "%%INK2%%")}</span>' for k in range(n))
        cols.append(f'<div style="position: absolute; left: {lx}%; top: 150px; transform: translate(-50%, -50%); display: flex; flex-direction: column; gap: 4px">{items}</div>')
        cols.append(f'<span style="position: absolute; left: {lx}%; top: 30px; transform: translateX(-50%); font-family: %%MONO%%; font-size: 12px; color: {"%%ACCINK%%" if ci == 0 else "%%INK2%%"}">×{n}</span>')
        if ci < 4:
            cols.append(f'<span style="position: absolute; left: {lx + 10}%; top: 142px; transform: translateX(-50%); color: %%MUTED%%">%%I:arrowr:14:MUTED%%</span>')
    cols.append('<div style="position: absolute; left: 0; right: 0; top: 262px; display: flex; justify-content: center; gap: 10px; flex-wrap: wrap">'
                '<span style="%%CHIP%%">≈ 200 ng in</span><span style="%%CHIP%%">overnight · one temperature</span><span style="%%CHIP%%; color: %%ACCINK%%; border-color: %%ACC%%">several thousand-fold</span></div>')
    return stage("".join(cols))


def e_cut():
    segs = [(8, 9), (18, 12), (31, 8), (40, 13), (54, 10), (65, 9), (75, 17)]
    top = ('<span style="position: absolute; left: 8%; top: 70px; ' + EB + '">One long copy</span>'
           '<div class="fill" style="position: absolute; left: 8%; width: 84%; top: 96px">' + strand(1000, "%%INK2%%").replace("width: 1000px", "width: 100%") + '</div>')
    parts = [top, '<span style="position: absolute; left: 8%; top: 150px; ' + EB + '">Fragments · 300–600 letters</span>']
    for i, (lx, w) in enumerate(segs):
        sx = (50 - (lx + w / 2)) * 0.6
        parts.append(f'<div class="gap" style="--sx: {sx:.0f}px; position: absolute; left: {lx}%; width: {w}%; top: 178px; animation-delay: {600 + i * 60}ms">'
                     + strand(10, "%%ACC%%" if i == 3 else "%%INK2%%").replace("width: 10px", "width: 100%") + '</div>')
    for i, gx in enumerate((17.5, 30.5, 39.5, 53.5, 64.5, 74.5)):
        parts.append(f'<span class="pop" style="position: absolute; left: {gx}%; top: 116px; transform: translateX(-50%); animation-delay: {300 + i * 90}ms">%%I:scissors:14:MUTED%%</span>')
    parts.append('<p style="position: absolute; left: 8%; right: 8%; top: 222px; margin: 0; font-size: 12px; line-height: 1.5; color: %%INK2%%">The amber piece carries a marker. With markers about 5,000 letters apart on average, most pieces carry one or none.</p>')
    return stage("".join(parts))


def e_stick():
    parts = ['<div style="position: absolute; left: 6%; right: 6%; top: 236px; height: 14px; border-radius: 4px; background: %%FILL2%%; border: 1px solid %%LINE2%%; box-sizing: border-box"></div>',
             '<span style="position: absolute; left: 6%; top: 258px; ' + EB + '">Glass chip · up to millions of bead types</span>']
    for i, lx in enumerate((15, 29, 43, 57, 71, 85)):
        amber = i == 2
        parts.append(f'<span style="position: absolute; left: {lx}%; top: 236px; width: 38px; height: 38px; margin: -38px 0 0 -19px; border-radius: 50%; '
                     f'background: {"%%ACCSOFT%%" if amber else "%%BG%%"}; border: 1.5px solid {"%%ACC%%" if amber else "%%INK2%%"}; box-sizing: border-box"></span>')
        parts.append(f'<span style="position: absolute; left: {lx}%; top: 150px; height: 48px; margin-left: -4px; border-left: 1.5px solid {"%%ACC%%" if amber else "%%INK2%%"}"></span>')
        parts.append(f'<span class="dock" style="position: absolute; left: {lx}%; top: 120px; height: 78px; margin-left: 1px; border-left: 1.5px solid %%INK%%; animation-delay: {300 + i * 180}ms"></span>')
    parts.append('<div style="position: absolute; left: 43%; top: 84px; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 2px; white-space: nowrap; text-align: center"><span style="font-size: 13px; font-weight: 500; color: %%ACCINK%%">50-letter probe</span><span style="font-size: 12px; color: %%INK2%%">ends right beside rs4988235</span></div>')
    parts.append('<span style="position: absolute; left: 6%; top: 34px; ' + EB + '">Your fragments drift down and pair with matching probes</span>')
    parts.append('<span style="position: absolute; left: 6%; top: 62px; display: inline-flex; align-items: center; gap: 8px; font-size: 12px; color: %%INK2%%"><span style="width: 14px; border-top: 1.5px solid %%INK%%"></span>your DNA<span style="width: 14px; border-top: 1.5px solid %%INK2%%; margin-left: 12px"></span>probe</span>')
    return stage("".join(parts))


def e_light():
    parts = ['<span style="position: absolute; left: 30%; top: 222px; width: 110px; height: 110px; margin: -55px 0 0 -55px; border-radius: 50%; background: %%BG%%; border: 1.5px solid %%INK2%%; box-sizing: border-box"></span>',
             '<span style="position: absolute; left: 30%; top: 284px; transform: translateX(-50%); white-space: nowrap; ' + EB + '">one bead, many probes</span>']
    tips = [(-48, "A", "RED"), (-24, "G", "GREEN"), (0, "A", "RED"), (24, "A", "RED"), (48, "G", "GREEN")]
    for i, (dx, letter, col) in enumerate(tips):
        h = 78 - abs(dx) // 3
        base = round(222 - (55 ** 2 - dx ** 2) ** 0.5 + 3)
        parts.append(f'<span style="position: absolute; left: calc(30% + {dx}px); top: {base - h}px; height: {h}px; border-left: 1.5px solid %%INK2%%"></span>')
        text = "#ffffff" if col == "RED" else "#0a0a0a"
        parts.append(f'<span class="pop" style="position: absolute; left: calc(30% + {dx}px); top: {base - h}px; width: 20px; height: 20px; margin: -20px 0 0 -10px; border-radius: 6px; background: %%{col}%%; '
                     f'box-shadow: 0 0 14px %%{col}%%; display: flex; align-items: center; justify-content: center; font-family: %%MONO%%; font-size: 11px; font-weight: 500; color: {text}; animation-delay: {500 + i * 200}ms">{letter}</span>')
    parts.append(label("56%", 60, "One extra letter per probe", "Whichever letter sits opposite your marker gets added, with a tag on it."))
    parts.append('<div style="position: absolute; left: 56%; top: 150px; display: flex; flex-direction: column; gap: 10px; font-size: 12px; color: %%INK2%%">'
                 '<span style="display: inline-flex; align-items: center; gap: 10px"><span style="width: 12px; height: 12px; border-radius: 4px; background: %%RED%%"></span>A glows red</span>'
                 '<span style="display: inline-flex; align-items: center; gap: 10px"><span style="width: 12px; height: 12px; border-radius: 4px; background: %%GREEN%%"></span>G glows green</span>'
                 '<span style="display: inline-flex; align-items: center; gap: 10px; color: %%INK%%">Both colours → one of each: AG</span></div>')
    return stage("".join(parts))


def e_scan():
    # plot area 300 x 230 at left 6%, top 24
    pts = []
    clouds = {"AA": (232, 196), "AG": (140, 112), "GG": (50, 34)}
    jit = [(-14, 6), (10, -8), (-4, -14), (16, 10), (-18, -4), (6, 16), (-8, 8), (14, -16), (2, -2), (-12, 14), (20, 0), (-2, -20)]
    k = 0
    for g, (cx, cy) in clouds.items():
        for j, (dx, dy) in enumerate(jit):
            pts.append(f'<span class="pop" style="position: absolute; left: {cx + dx}px; top: {cy + dy}px; width: 7px; height: 7px; margin: -3.5px 0 0 -3.5px; border-radius: 50%; background: %%MUTED%%; animation-delay: {200 + k * 18}ms"></span>')
            k += 1
        lx, ly = {"AA": (cx - 8, cy + 26), "AG": (cx + 30, cy - 26), "GG": (cx + 30, cy - 6)}[g]
        pts.append(f'<span style="position: absolute; left: {lx}px; top: {ly}px; font-family: %%MONO%%; font-size: 11px; color: %%INK%%">{g}</span>')
    pts.append('<span class="pulse" style="position: absolute; left: 146px; top: 118px; width: 26px; height: 26px; margin: -13px 0 0 -13px; border-radius: 50%; border: 1px solid %%ACC%%; box-sizing: border-box"></span>')
    pts.append('<span class="pop" style="position: absolute; left: 146px; top: 118px; width: 11px; height: 11px; margin: -5.5px 0 0 -5.5px; border-radius: 50%; background: %%ACC%%; animation-delay: 1200ms"></span>')
    pts.append('<span style="position: absolute; left: 160px; top: 128px; font-family: %%MONO%%; font-size: 11px; color: %%ACCINK%%">you</span>')
    pts.append('<span class="pop" style="position: absolute; left: 196px; top: 70px; width: 7px; height: 7px; margin: -3.5px 0 0 -3.5px; border-radius: 50%; border: 1.5px solid %%MUTED%%; box-sizing: border-box; animation-delay: 1000ms"></span>')
    pts.append('<span style="position: absolute; left: 206px; top: 62px; font-family: %%MONO%%; font-size: 11px; color: %%MUTED%%">-- no call</span>')
    plot = (f'<div style="position: absolute; left: 4%; top: 22px; width: 300px; height: 232px; border-left: 1px solid %%INK2%%; border-bottom: 1px solid %%INK2%%">{"".join(pts)}</div>'
            '<span style="position: absolute; left: 4%; top: 262px; font-family: %%MONO%%; font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; color: %%MUTED%%">red signal →</span>'
            '<span style="position: absolute; left: 4%; top: 2px; font-family: %%MONO%%; font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; color: %%MUTED%%">↑ green signal</span>')
    return stage(plot + label("66%", 40, "Each dot is one person", "measured at this one marker. Three clouds, three genotypes.", width=180)
                 + label("66%", 132, "Between clouds", "the call is left blank and written as --.", width=180))


def e_file():
    bars = lambda w, d: f'<div class="tick" style="height: 22px; display: flex; align-items: center; animation-delay: {d}ms"><span style="display: block; width: {w}%; height: 7px; border-radius: 4px; background: %%FILL2%%"></span></div>'
    rows = (bars(72, 200) + bars(64, 280)
            + '<div class="tick" style="height: 26px; margin: 0 -10px; padding: 0 10px; border-radius: 8px; background: %%ACCSOFT%%; display: flex; align-items: center; font-family: %%MONO%%; font-size: 12px; color: %%INK%%; white-space: nowrap; animation-delay: 380ms">"rs4988235","2","136608646","AG"</div>'
            + bars(70, 460)
            + '<div class="tick" style="height: 22px; display: flex; align-items: center; gap: 10px; animation-delay: 540ms"><span style="display: block; width: 50%; height: 7px; border-radius: 4px; background: %%FILL2%%"></span><span style="font-family: %%MONO%%; font-size: 12px; color: %%INK2%%">"--"</span><span style="font-size: 11px; color: %%MUTED%%">no call</span></div>'
            + bars(66, 620) + bars(58, 700))
    card = ('<div style="position: absolute; left: 2%; top: 20px; width: 58%; border: 1px solid %%LINE%%; border-radius: 14px; background: %%BG%%; overflow: hidden">'
            '<div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 10px 14px; border-bottom: 1px solid %%LINE%%"><span style="font-family: %%MONO%%; font-size: 11px; color: %%INK%%">myheritage_raw.csv</span><span style="font-family: %%MONO%%; font-size: 10px; color: %%MUTED%%">612,339 lines</span></div>'
            '<div style="padding: 10px 14px 12px; display: flex; flex-direction: column"><div style="font-family: %%MONO%%; font-size: 11px; color: %%MUTED%%; height: 22px; display: flex; align-items: center">RSID,CHROMOSOME,POSITION,RESULT</div>'
            + rows + '</div></div>')
    hand = ('<span style="position: absolute; left: calc(60% + 14px); top: 132px">%%I:arrowr:18:ACC%%</span>'
            '<div class="pop" style="position: absolute; left: calc(60% + 44px); top: 96px; right: 0; border: 1px solid %%ACC%%; border-radius: 14px; background: %%BG%%; padding: 14px; display: flex; flex-direction: column; gap: 8px; animation-delay: 900ms">'
            '<span style="display: inline-flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 500">%%I:shield:16:ACC%%This page</span>'
            '<span style="font-size: 12px; line-height: 1.45; color: %%INK2%%">reads it in your tab. Nothing is uploaded.</span></div>')
    return stage(card + hand)


EXTRACT = [
    ("Spit", "At home", "Spit in a tube", e_spit,
     "You fill a tube with about 2 mL of saliva and seal it. Spit carries cells shed from your mouth and white blood cells, and every one of them holds a full copy of your DNA.",
     "Up to 74% of the DNA in saliva comes from white blood cells, not cheek cells. It's the same genome either way, so it doesn't change a letter.",
     [("DNA Genotek · saliva facts", "https://blog.dnagenotek.com/8-facts-most-people-dont-know-about-dna-from-saliva")]),
    ("Break open", "Lab · extraction", "Break the cells open", e_lysis,
     "Detergent dissolves the fatty membranes around each cell and its nucleus, spilling the DNA out. An enzyme called a protease digests the proteins — including the histones DNA is wound around.",
     "Nothing yet. This is the dish-soap classroom experiment, done with lab-grade reagents.",
     [("LSU Health · DNA extraction steps", "https://alliedhealth.lsuhsc.edu/ClinicalLaboratory/PowerPoint%20for%20CLPC/Fall%202018/Brunson%202018%20DNA%20extraction%20handout.pdf")]),
    ("Pull out", "Lab · extraction", "Pull the DNA out", e_purify,
     "Salt and alcohol make the DNA drop out of solution — it doesn't dissolve in alcohol — as pale threads. It's washed, dried and dissolved again in a clean buffer.",
     "Illumina's chip protocol starts from about 200 nanograms of this purified DNA.",
     [("Wikipedia · DNA extraction", "https://en.wikipedia.org/wiki/DNA_extraction"), ("Illumina · Infinium", "https://www.illumina.com/products/by-brand/infinium.html")]),
    ("Copy", "Day 1 · overnight", "Copy the whole genome", e_copy,
     "The DNA is unzipped and copied overnight at one steady temperature, multiplying it several thousand-fold. The copying is even: neither version of any letter gets favoured.",
     "Even copying matters. Favour one parent's copy, and a mixed pair like AG could be read as AA.",
     [("Illumina · Infinium workflow (PDF)", "https://assets.illumina.com/content/dam/illumina-marketing/documents/products/workflows/workflow_infinium.pdf")]),
    ("Cut", "Day 2", "Cut it into pieces", e_cut,
     "An enzyme snips the copies into fragments of 300 to 600 letters. The reaction stops on its own, so pieces don't get chopped too small. Alcohol then gathers the fragments up again.",
     "Markers on a chip sit about 5,000 letters apart on average, so most fragments carry one marker or none.",
     [("Illumina · Infinium chemistry (PDF)", "https://support.illumina.com/content/dam/illumina-support/courses/infinium-chemistry-2/story_content/external_files/Infinium_Chemistry_Transcript.pdf")]),
    ("Stick", "Day 2 · overnight", "Stick them to the chip", e_stick,
     "The fragments flow over a glass chip covered in microscopic beads. Each bead type carries a 50-letter probe that matches the DNA right beside one marker. Overnight, fragments pair up with their matches.",
     "One bead type is roughly one line of your file. A marker with no bead on your company's chip simply isn't in the file — like the two of our 41 missing from yours.",
     [("Illumina · Infinium workflow (PDF)", "https://assets.illumina.com/content/dam/illumina-marketing/documents/products/workflows/workflow_infinium.pdf")]),
    ("Light up", "Day 3", "Add one glowing letter", e_light,
     "Each probe is extended by exactly one letter — the one opposite your marker — and that letter carries a tag. Stains then make the two possible letters glow in two colours, red and green.",
     "A bead glowing only red, only green, or both is how one marker becomes two of one letter, two of the other, or one of each.",
     [("Illumina · Infinium chemistry (PDF)", "https://support.illumina.com/content/dam/illumina-support/courses/infinium-chemistry-2/story_content/external_files/Infinium_Chemistry_Transcript.pdf")]),
    ("Scan", "Day 3", "Scan and call", e_scan,
     "A laser scanner measures how brightly every bead glows in red and in green. Software groups thousands of samples per marker into three clouds, and the cloud your dot lands in becomes your genotype.",
     "For common markers, chip calls are over 99% accurate. For very rare ones the clouds barely exist: in UK Biobank, only 16% of very rare chip calls were confirmed by sequencing.",
     [("JoVE 2013 · Infinium protocol", "https://doi.org/10.3791/50683"), ("Weedon et al. 2021 · BMJ", "https://doi.org/10.1136/bmj.n214")]),
    ("File", "Download", "Write the file", e_file,
     "Each call becomes two letters, usually on the reference genome's + strand, written one line per marker: name, chromosome, position, letters. A dot that fell between clouds is written as “--”.",
     "This is the file you choose on this page. From here on, everything happens inside your browser tab.",
     [("How this page reads it", "Engine.dc.html")]),
]


def extract_block(i):
    lab, group, title, fn, body, note, links = EXTRACT[i]
    lk = "".join(link(t, u) for t, u in links)
    return (f'<sc-if value="{{{{ x{i} }}}}" hint-placeholder-val="{{{{ {"true" if i == 0 else "false"} }}}}">'
            f'<div class="rise" style="display: flex; flex-wrap: wrap; gap: 24px 40px; align-items: stretch; min-height: 490px">'
            f'<div style="flex: 999 1 560px; min-width: 0; %%CARD%%; padding: 28px 24px; display: flex; align-items: center; overflow: hidden">{fn()}</div>'
            f'<div style="flex: 1 1 340px; min-width: 0; display: flex; flex-direction: column; gap: 14px; padding: 8px 0">'
            f'<span style="{EB}">Step {i + 1} of 9 · {group}</span>'
            f'<h3 style="%%H%%; font-size: 32px; line-height: 1.1">{title}</h3>'
            f'<p style="%%P%%; font-size: 15px">{body}</p>'
            f'<div style="border: 1px solid %%LINE%%; border-radius: 14px; background: %%BG%%; padding: 14px 16px; display: flex; flex-direction: column; gap: 6px">'
            f'<span style="{EB}; color: %%ACCINK%%">In your file</span><p style="margin: 0; font-size: 14px; line-height: 1.55; color: %%INK%%; text-wrap: pretty">{note}</p></div>'
            f'<div style="display: flex; gap: 4px 16px; flex-wrap: wrap; margin-top: auto">{lk}</div>'
            f'</div></div></sc-if>')


# day brackets above the rail
GROUPS = [("Sample", 3), ("Day 1", 1), ("Day 2", 2), ("Day 3", 2), ("File", 1)]
brackets = "".join(
    f'<div style="grid-column: span {n} / span {n}; display: flex; flex-direction: column; gap: 6px; padding: 0 6px">'
    f'<span style="{EB}; text-align: center">{g}</span><span style="height: 6px; border: 1px solid %%LINE2%%; border-bottom: 0; border-radius: 4px 4px 0 0"></span></div>'
    for g, n in GROUPS)

rail = f'''<div style="overflow-x: auto; padding-bottom: 4px">
<div style="min-width: 680px">
<div style="display: grid; grid-template-columns: repeat(9, minmax(0, 1fr)); gap: 0">{brackets}</div>
<div style="position: relative; margin-top: 10px">
<span aria-hidden="true" style="position: absolute; left: 5.55%; right: 5.55%; top: 22px; border-top: 1px solid %%LINE2%%"></span>
<span aria-hidden="true" style="position: absolute; left: 5.55%; top: 21px; height: 2px; width: {{{{ xLine }}}}; background: %%ACC%%; transition: width .6s cubic-bezier(0.16,1,0.3,1)"></span>
<ol style="position: relative; list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(9, minmax(0, 1fr))">
<sc-for list="{{{{ xl }}}}" as="it" hint-placeholder-count="9">
<li style="display: flex; flex-direction: column; align-items: center; gap: 8px">
<sc-if value="{{{{ it.on }}}}" hint-placeholder-val="{{{{ false }}}}"><button aria-current="step" aria-label="Step {{{{ it.num }}}}: {{{{ it.label }}}}" onClick="{{{{ it.pick }}}}" class="cta" style="width: 44px; height: 44px; border-radius: 50%; border: 0; background: %%ACC%%; color: %%ONACC%%; font-family: %%MONO%%; font-size: 13px; font-weight: 500; cursor: pointer">{{{{ it.num }}}}</button></sc-if>
<sc-if value="{{{{ it.done }}}}" hint-placeholder-val="{{{{ false }}}}"><button aria-label="Step {{{{ it.num }}}}: {{{{ it.label }}}}" onClick="{{{{ it.pick }}}}" class="ghost" style="width: 44px; height: 44px; border-radius: 50%; border: 1px solid %%INK%%; background: %%INK%%; color: %%BG%%; font-family: %%MONO%%; font-size: 13px; cursor: pointer">{{{{ it.num }}}}</button></sc-if>
<sc-if value="{{{{ it.todo }}}}" hint-placeholder-val="{{{{ true }}}}"><button aria-label="Step {{{{ it.num }}}}: {{{{ it.label }}}}" onClick="{{{{ it.pick }}}}" class="ghost" style="width: 44px; height: 44px; border-radius: 50%; border: 1px solid %%LINE2%%; background: %%BG%%; color: %%INK2%%; font-family: %%MONO%%; font-size: 13px; cursor: pointer">{{{{ it.num }}}}</button></sc-if>
<span style="font-size: 12px; color: %%INK2%%; text-align: center">{{{{ it.label }}}}</span>
</li>
</sc-for>
</ol>
</div>
</div>
</div>'''


def controls(prefix, total):
    return (f'<div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap">'
            f'<button class="ghost" onClick="{{{{ {prefix}Prev }}}}" aria-label="Previous" style="%%GHOST%%; width: 44px; padding: 0; justify-content: center">%%I:arrowl:16:INK%%</button>'
            f'<button class="ghost" onClick="{{{{ {prefix}Toggle }}}}" style="%%GHOST%%; min-width: 96px; justify-content: center">'
            f'<sc-if value="{{{{ {prefix}Auto }}}}" hint-placeholder-val="{{{{ true }}}}"><span style="display: inline-flex; align-items: center; gap: 8px">%%I:pause:14:INK%%Pause</span></sc-if>'
            f'<sc-if value="{{{{ {prefix}Still }}}}" hint-placeholder-val="{{{{ false }}}}"><span style="display: inline-flex; align-items: center; gap: 8px">%%I:play:14:INK%%Play</span></sc-if></button>'
            f'<button class="ghost" onClick="{{{{ {prefix}Next }}}}" aria-label="Next" style="%%GHOST%%; width: 44px; padding: 0; justify-content: center">%%I:arrowr:16:INK%%</button>'
            f'<span style="margin-left: 6px; font-family: %%MONO%%; font-size: 12px; color: %%INK2%%; font-variant-numeric: tabular-nums">{{{{ {prefix}Num }}}} / {total:02d}</span></div>')


zlist = f'''<ol style="list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px">
<sc-for list="{{{{ zl }}}}" as="it" hint-placeholder-count="7">
<li>
<sc-if value="{{{{ it.on }}}}" hint-placeholder-val="{{{{ false }}}}"><button aria-current="step" onClick="{{{{ it.pick }}}}" style="position: relative; width: 100%; min-height: 60px; padding: 10px 16px; border: 1px solid %%LINE2%%; border-radius: 14px; background: %%FILL%%; display: grid; grid-template-columns: 28px minmax(0, 1fr); gap: 12px; align-items: center; text-align: left; cursor: pointer; overflow: hidden; color: %%INK%%"><span style="font-family: %%MONO%%; font-size: 11px; color: %%ACCINK%%">{{{{ it.num }}}}</span><span style="display: flex; flex-direction: column; gap: 2px"><span style="font-size: 15px; font-weight: 500">{{{{ it.title }}}}</span><span style="font-size: 12px; color: %%INK2%%">{{{{ it.sub }}}}</span></span><sc-if value="{{{{ it.prog }}}}" hint-placeholder-val="{{{{ false }}}}"><span class="lin" style="position: absolute; left: 0; right: 0; bottom: 0; height: 2px; background: %%ACC%%; animation-duration: 5.5s"></span></sc-if></button></sc-if>
<sc-if value="{{{{ it.off }}}}" hint-placeholder-val="{{{{ true }}}}"><button class="row" onClick="{{{{ it.pick }}}}" style="width: 100%; min-height: 52px; padding: 8px 16px; border: 1px solid transparent; border-radius: 14px; background: transparent; display: grid; grid-template-columns: 28px minmax(0, 1fr); gap: 12px; align-items: center; text-align: left; cursor: pointer; color: %%INK2%%"><span style="font-family: %%MONO%%; font-size: 11px; color: %%MUTED%%">{{{{ it.num }}}}</span><span style="font-size: 14px">{{{{ it.title }}}}</span></button></sc-if>
</li>
</sc-for>
</ol>'''

# ---------------------------------------------------------------- chip vs sequencing pictogram
pictogram = '''<section class="rise" style="margin-top: 72px; %%CARD%%; padding: 32px; display: flex; flex-wrap: wrap; gap: 28px 40px; align-items: center">
<div style="flex: 1 1 300px; min-width: 0; display: flex; flex-direction: column; gap: 14px">
<span style="%%EYEBROW%%">Chip vs. sequencing</span>
<h3 style="%%H%%; font-size: 32px; line-height: 1.12">Your chip read about one letter in every 5,000.</h3>
<p style="%%P%%; font-size: 15px">Each square is one letter of your genome — 5,000 of them. A genotyping chip looks at about one: the amber square. Whole-genome sequencing reads all of them, across all 3.055 billion. That's why a chip is cheap and good at common variants, and blind to most rare ones.</p>
<div style="display: flex; gap: 8px; flex-wrap: wrap"><span style="%%CHIP%%">≈ 600,000 read</span><span style="%%CHIP%%">≈ 3,055,000,000 letters</span></div>
</div>
<div style="flex: 999 1 560px; min-width: 0; overflow-x: auto">
<div aria-hidden="true" style="position: relative; width: 625px; height: 200px; margin: 0 auto; background-color: %%FILL2%%; background-image: linear-gradient(90deg, %%FILL%% 1px, transparent 1px), linear-gradient(%%FILL%% 1px, transparent 1px); background-size: 5px 5px">
<span class="pulse" style="position: absolute; left: 412px; top: 102px; width: 24px; height: 24px; margin: -9.5px 0 0 -9.5px; border-radius: 50%; border: 1px solid %%ACC%%; box-sizing: border-box"></span>
<span style="position: absolute; left: 411px; top: 101px; width: 4px; height: 4px; background: %%ACC%%"></span>
</div>
<p style="margin: 10px 0 0; text-align: center; font-family: %%MONO%%; font-size: 11px; color: %%MUTED%%">125 × 40 = 5,000 letters · 1 read by the chip</p>
</div>
</section>'''

# ---------------------------------------------------------------- 03 · Use
def bars_shared():
    return ('<div aria-hidden="true" style="display: flex; flex-direction: column; gap: 8px; padding: 6px 0">'
            '<div style="display: grid; grid-template-columns: 52px minmax(0, 1fr); gap: 10px; align-items: center"><span style="font-size: 11px; color: %%MUTED%%">You</span><span style="position: relative; height: 10px; border-radius: 5px; background: %%FILL2%%"><span class="fill" style="position: absolute; left: 38%; width: 30%; top: 0; bottom: 0; border-radius: 5px; background: %%ACC%%"></span></span></div>'
            '<div style="display: grid; grid-template-columns: 52px minmax(0, 1fr); gap: 10px; align-items: center"><span style="font-size: 11px; color: %%MUTED%%">Cousin</span><span style="position: relative; height: 10px; border-radius: 5px; background: %%FILL2%%"><span class="fill" style="position: absolute; left: 38%; width: 30%; top: 0; bottom: 0; border-radius: 5px; background: %%ACC%%; animation-delay: .5s"></span></span></div>'
            '<span style="font-size: 11px; color: %%INK2%%; padding-left: 62px">one long identical stretch</span></div>')


def bars_accuracy():
    return ('<div style="display: flex; flex-direction: column; gap: 10px; padding: 6px 0">'
            '<div style="display: flex; flex-direction: column; gap: 4px"><div style="display: flex; justify-content: space-between; font-size: 12px; color: %%INK2%%"><span>Common markers</span><span style="font-family: %%MONO%%; color: %%INK%%">&gt; 99%</span></div><span style="height: 6px; border-radius: 3px; background: %%FILL2%%; overflow: hidden"><span class="fill" style="display: block; width: 99%; height: 100%; background: %%INK2%%"></span></span></div>'
            '<div style="display: flex; flex-direction: column; gap: 4px"><div style="display: flex; justify-content: space-between; font-size: 12px; color: %%INK2%%"><span>Very rare markers</span><span style="font-family: %%MONO%%; color: %%INK%%">16%</span></div><span style="height: 6px; border-radius: 3px; background: %%FILL2%%; overflow: hidden"><span class="fill" style="display: block; width: 16%; height: 100%; background: %%ACC%%; animation-delay: .4s"></span></span></div>'
            '<span style="font-size: 11px; color: %%MUTED%%">chip calls confirmed by sequencing · UK Biobank</span></div>')


def str_chips():
    def row(who, n, d):
        chips = "".join(f'<span class="pop" style="width: 9px; height: 14px; border-radius: 3px; background: {"%%ACC%%" if k >= 11 else "%%INK2%%"}; animation-delay: {d + k * 40}ms"></span>' for k in range(n))
        return (f'<div style="display: grid; grid-template-columns: 64px minmax(0, 1fr) 54px; gap: 10px; align-items: center"><span style="font-size: 11px; color: %%MUTED%%">{who}</span>'
                f'<span style="display: flex; gap: 2px">{chips}</span><span style="font-family: %%MONO%%; font-size: 11px; color: %%INK%%; text-align: right">×{n}</span></div>')
    return ('<div style="display: flex; flex-direction: column; gap: 8px; padding: 6px 0">' + row("Person A", 11, 200) + row("Person B", 13, 500)
            + '<span style="font-size: 11px; color: %%MUTED%%">each block = one copy of GATA, at one locus</span></div>')


def chain():
    nodes = ["Crime-scene DNA", "Distant cousins in a database", "Family trees", "Discarded DNA confirms"]
    items = []
    for i, n in enumerate(nodes):
        items.append(f'<div style="display: flex; flex-direction: column; align-items: center; gap: 6px; flex: 1 1 0; min-width: 0; text-align: center">'
                     f'<span class="pop" style="width: 12px; height: 12px; border-radius: 50%; background: {"%%ACC%%" if i in (0, 3) else "%%INK2%%"}; animation-delay: {200 + i * 220}ms"></span>'
                     f'<span style="font-size: 11px; line-height: 1.35; color: %%INK2%%">{n}</span></div>')
    return ('<div style="position: relative; display: flex; gap: 6px; padding: 6px 0">'
            '<span aria-hidden="true" style="position: absolute; left: 12%; right: 12%; top: 12px; border-top: 1px dashed %%LINE2%%"></span>' + "".join(items) + '</div>')


def big(n, sub):
    return f'<div style="display: flex; align-items: baseline; gap: 12px; flex-wrap: wrap; padding: 4px 0"><span style="%%H%%; font-size: 40px; line-height: 1">{n}</span><span style="font-size: 12px; line-height: 1.45; color: %%INK2%%; flex: 1 1 140px">{sub}</span></div>'


USES = [
    ("users", "Consumer companies", "Finding relatives and ancestry",
     "Companies compare your markers with every other customer's. Long identical stretches mean a shared ancestor — the longer the stretch, the closer the relative. Ancestry estimates compare you with reference groups.",
     bars_shared(), "Matching works both ways: the people you can find can also find you.",
     [("Nielsen et al. 2017 · Nature", "https://pubmed.ncbi.nlm.nih.gov/28102248/")]),
    ("stetho", "Doctors &amp; clinical labs", "Health and carrier screening",
     "Clinical tests are ordered by a doctor and check specific genes with validated methods. Consumer chips weren't built for that, and their raw data often comes with a not-for-medical-use disclaimer.",
     bars_accuracy(), "In one lab's review, 40% of variants from consumer raw data that patients sent for confirmation were false positives.",
     [("Weedon et al. 2021 · BMJ", "https://doi.org/10.1136/bmj.n214"), ("Tandy-Connor et al. 2018", "https://doi.org/10.1038/gim.2018.38")]),
    ("pill", "Prescribers", "Choosing medicines",
     "Some genes change how your body activates or clears a drug. Since March 2010, clopidogrel (Plavix), an anti-clotting drug, has carried an FDA boxed warning: CYP2C19 poor metabolizers may get less benefit.",
     big("2–14%", "of people are estimated to be poor metabolizers, depending on ancestry"), "Never change a medicine because of a consumer file. Clinicians use clinical-grade tests.",
     [("FDA safety communication · 2010", "https://www.fda.gov/drugs/postmarket-drug-safety-information-patients-and-providers/fda-drug-safety-communication-reduced-effectiveness-plavix-clopidogrel-patients-who-are-poor")]),
    ("scale", "Forensic labs", "Identifying people in criminal cases",
     "Police DNA profiles don't use your file's kind of marker. They count short repeats — GATA, GATA, GATA… — at 20 standard places, the FBI's CODIS core loci since January 2017. Repeat counts vary a lot between people.",
     str_chips(), "The core loci are considered to carry no medical or disease information.",
     [("NIST STRBase · core loci", "https://strbase-archive.nist.gov/coreSTRs.htm"), ("RTI · switching to 20 loci (PDF)", "https://sakitta.rti.org/resources/docs/12104SAKIImpctSAKTstCoreLociv3.pdf")]),
    ("search", "Investigators", "Genetic genealogy",
     "In April 2018, investigators named a suspect in the Golden State Killer case by uploading crime-scene DNA to GEDmatch, a free genealogy site, and building family trees from his distant relatives. DNA he discarded confirmed it.",
     chain(), "GEDmatch made police matching opt-in in May 2019. A 2018 study projected that about 60% of searches for people of European descent would find a third cousin or closer.",
     [("NPR · 2018", "https://www.npr.org/sections/thetwo-way/2018/04/27/606624218"), ("NBC News", "https://www.nbcnews.com/news/amp/ncna919236"), ("Bloomberg · 2019", "https://www.bloomberg.com/news/articles/2019-06-10/dna-site-that-helps-cold-case-sleuths-curbs-access-for-police"), ("Erlich et al. 2018", "https://doi.org/10.1126/science.aau4832")]),
    ("microscope", "Researchers", "Finding what letters do",
     "Studies compare the genomes of thousands of people to find letters that turn up more often alongside a trait. Every card in this tool comes from studies like that.",
     big("33,996", "people in the study behind the vitamin D markers"), "That's why cards say “associated”: a pattern across many people, not a verdict about one.",
     [("Wang et al. 2010 · The Lancet", "https://pubmed.ncbi.nlm.nih.gov/20541252/")]),
]

use_cards = "\n".join(
    f'''<article class="lift rise" style="%%CARD%%; padding: 26px; display: flex; flex-direction: column; gap: 14px; min-width: 0; animation-delay: {i * 70}ms">
<div style="display: flex; align-items: center; gap: 12px"><span style="width: 40px; height: 40px; flex: none; border-radius: 50%; background: %%BG%%; border: 1px solid %%LINE%%; display: flex; align-items: center; justify-content: center">%%I:{ic}:18:INK%%</span><span style="{EB}">{who}</span></div>
<h3 style="%%H%%; font-size: 26px; line-height: 1.15">{title}</h3>
<p style="%%P%%">{body}</p>
{vis}
<div style="display: grid; grid-template-columns: 16px minmax(0, 1fr); gap: 10px; padding-top: 14px; border-top: 1px solid %%LINE%%">%%I:info:15:INK2%%<p style="margin: 0; font-size: 13px; line-height: 1.5; color: %%INK%%; text-wrap: pretty">{note}</p></div>
<div style="display: flex; gap: 2px 14px; flex-wrap: wrap; margin-top: auto">{"".join(link(t, u) for t, u in links)}</div>
</article>''' for i, (ic, who, title, body, vis, note, links) in enumerate(USES))

# ---------------------------------------------------------------- page
parts_nav = [("01", "Understand", "Zoom from you to one line of your file", "#understand"),
             ("02", "Extract", "Nine steps from spit to file", "#extract"),
             ("03", "Use", "Six things people do with DNA", "#use")]
nav = "".join(
    f'<a href="{h}" class="row nudge-r" style="display: grid; grid-template-columns: 36px minmax(0, 1fr) 18px; gap: 12px; align-items: center; min-height: 64px; padding: 10px 16px; border-top: 1px solid %%LINE%%; color: %%INK%%; text-decoration: none">'
    f'<span style="font-family: %%MONO%%; font-size: 11px; letter-spacing: 0.16em; color: %%ACCINK%%">{n}</span>'
    f'<span style="display: flex; flex-direction: column; gap: 2px"><span style="font-family: %%SERIF%%; font-weight: 300; font-size: 22px; line-height: 1.15">{t}</span><span style="font-size: 12px; color: %%MUTED%%">{d}</span></span>%%I:arrowd:16:INK2%%</a>'
    for n, t, d, h in parts_nav)


def chapter(num, name, h2, p, anchor):
    return (f'<div id="{anchor}" style="display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; flex-wrap: wrap">'
            f'<div style="display: flex; flex-direction: column; gap: 14px; max-width: 720px"><span style="{EB}"><span style="color: %%ACCINK%%">{num}</span> · {name}</span>'
            f'<h2 style="%%H%%; font-size: 44px; line-height: 1.08; letter-spacing: -0.02em">{h2}</h2></div>'
            f'<p style="%%P%%; max-width: 400px; font-size: 15px">{p}</p></div>')


html = f'''<div style="background: %%BG%%; color: %%INK%%; font-family: %%SANS%%; -webkit-font-smoothing: antialiased">
%%SHELL:1:1%%
<main style="%%WRAP%%; padding-top: 48px; padding-bottom: 96px">
<section style="display: flex; flex-wrap: wrap; gap: 32px 56px; align-items: flex-end">
<div class="rise" style="flex: 999 1 560px; min-width: 0; display: flex; flex-direction: column; gap: 18px">
<span style="{EB}">How DNA works · read it, extract it, use it</span>
<h1 style="%%H%%; font-size: 60px; line-height: 1.02; letter-spacing: -0.03em">How a little spit becomes 600,000 lines of text.</h1>
<p style="%%P%%; font-size: 17px; max-width: 600px">Nobody typed your file. A lab washed DNA out of your cells, copied it, cut it up, stuck it to a glass chip and read it with lasers. Here is each step, what it means for the letters you see, and what people do with DNA once it's read.</p>
</div>
<nav aria-label="Parts of this page" class="rise" style="flex: 1 1 360px; min-width: 0; border-bottom: 1px solid %%LINE%%; animation-delay: 120ms">{nav}</nav>
</section>

<section style="margin-top: 96px">
{chapter("01", "Understand", "Zoom from you to one line of your file.", "Seven stops, from your whole body down to the single letter pair one line of your file records. It plays by itself; pick a stop to hold it there.", "understand")}
<div style="margin-top: 32px; display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start">
<div style="flex: 999 1 600px; min-width: 0">
{"".join(zoom_block(i) for i in range(7))}
</div>
<div style="flex: 1 1 320px; min-width: 0; display: flex; flex-direction: column; gap: 16px">
{controls("z", 7)}
{zlist}
</div>
</div>
</section>

<section style="margin-top: 112px">
{chapter("02", "Extract", "From spit to file, in nine steps.", "What happens between the post box and your download, following Illumina's published Infinium protocol — a common way genotyping chips are run. Kits differ in the details; the shape is the same.", "extract")}
<div style="margin-top: 36px; display: flex; flex-direction: column; gap: 28px">
<div style="display: flex; flex-wrap: wrap; gap: 16px 32px; align-items: flex-end; justify-content: space-between">
<div style="flex: 999 1 640px; min-width: 0">{rail}</div>
<div style="flex: 0 0 auto">{controls("x", 9)}</div>
</div>
{"".join(extract_block(i) for i in range(9))}
</div>
{pictogram}
</section>

<section style="margin-top: 112px">
{chapter("03", "Use", "What people do with DNA once it's read.", "Six uses, from finding cousins to solving crimes — each with the catch that comes with it.", "use")}
<div style="margin-top: 32px; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(330px, 100%), 1fr)); gap: 16px">
{use_cards}
</div>
</section>

<section class="rise" style="margin-top: 72px; border: 1px solid %%ACC%%; border-radius: 24px; background: %%RAISED%%; padding: 36px; display: flex; flex-wrap: wrap; gap: 24px 48px; align-items: center">
<div style="flex: 999 1 520px; min-width: 0; display: flex; flex-direction: column; gap: 14px">
<span style="display: inline-flex; align-items: center; gap: 8px; {EB}; color: %%INK%%">%%I:shield:16:ACC%%And this page?</span>
<h2 style="%%H%%; font-size: 36px; line-height: 1.1">None of the above happens here.</h2>
<p style="%%P%%; font-size: 15px; max-width: 640px">There's no database to match you against, no server to send your file to, and nothing saved after you close the tab. This page picks up your file where step 9 left it — and stops there.</p>
</div>
<div style="flex: 1 1 260px; min-width: 0; display: flex; flex-direction: column; gap: 4px">
{link("How the engine works", "Engine.dc.html")}
{link("Every source on one page", "Sources.dc.html")}
{link("Back to the helix", "Helix.dc.html")}
</div>
</section>

<div style="margin-top: 48px; padding-top: 20px; border-top: 1px solid %%LINE%%; display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; font-size: 13px; line-height: 1.5; color: %%MUTED%%">
<span style="display: inline-flex; align-items: center; gap: 8px">%%I:shield:14:ACC%%Static site. Nothing on this page needs your file.</span>
<span>Association, not destiny.</span>
</div>
</main>
</div>
'''

ZL = [{"num": f"{i + 1:02d}", "title": ZOOM[i][0], "sub": ZSUB[i]} for i in range(7)]
XL = [{"num": str(i + 1), "label": EXTRACT[i][0]} for i in range(9)]

import json
script = '''class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { z: 0, za: true, x: 0, xa: true };
    this.zt = Date.now();
    this.xt = Date.now();
  }
  componentDidMount() {
    const still = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) { this.setState({ za: false, xa: false }); return; }
    this.timer = setInterval(() => {
      const now = Date.now();
      const s = this.state;
      const up = {};
      if (s.za && now - this.zt > 5500) { up.z = (s.z + 1) % 7; this.zt = now; }
      if (s.xa && now - this.xt > 6500) { up.x = (s.x + 1) % 9; this.xt = now; }
      if (Object.keys(up).length) this.setState(up);
    }, 250);
  }
  componentWillUnmount() {
    clearInterval(this.timer);
  }
  goZ(i) { this.zt = Date.now(); this.setState({ z: (i + 7) % 7, za: false }); }
  goX(i) { this.xt = Date.now(); this.setState({ x: (i + 9) % 9, xa: false }); }
  renderVals() {
    const s = this.state;
    const ZL = __ZL__;
    const XL = __XL__;
    const v = {
      zl: ZL.map((it, i) => Object.assign({}, it, { on: i === s.z, off: i !== s.z, prog: i === s.z && s.za, pick: () => this.goZ(i) })),
      xl: XL.map((it, i) => Object.assign({}, it, { on: i === s.x, done: i < s.x, todo: i > s.x, pick: () => this.goX(i) })),
      zAuto: s.za, zStill: !s.za, xAuto: s.xa, xStill: !s.xa,
      zToggle: () => { this.zt = Date.now(); this.setState({ za: !s.za }); },
      xToggle: () => { this.xt = Date.now(); this.setState({ xa: !s.xa }); },
      zPrev: () => this.goZ(s.z - 1), zNext: () => this.goZ(s.z + 1),
      xPrev: () => this.goX(s.x - 1), xNext: () => this.goX(s.x + 1),
      zNum: String(s.z + 1).padStart(2, '0'), xNum: String(s.x + 1).padStart(2, '0'),
      xLine: (s.x / 8 * 88.9).toFixed(2) + '%'
    };
    for (let i = 0; i < 7; i++) v['z' + i] = s.z === i;
    for (let i = 0; i < 9; i++) v['x' + i] = s.x === i;
    return v;
  }
}'''.replace("__ZL__", json.dumps(ZL)).replace("__XL__", json.dumps(XL))

open("tpl_extract.html", "w").write(html + "\n---SCRIPT---\n" + script)
print(len(html))
