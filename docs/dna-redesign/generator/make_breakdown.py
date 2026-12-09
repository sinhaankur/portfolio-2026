"""Write tpl_breakdown.html — How DNA works · Your DNA, broken down."""
import math, sys
sys.path.insert(0, ".")
from build import CHR

TOTAL = 612339
GENOME = 3_055_000_000

# ---- scale stages (log10 bars) ----
stages = [
    ("3,055,000,000", "letters in one copy of your genome", "You carry two copies — one from each parent.", GENOME, "INK"),
    ("4.1–5.0 million", "places a typical genome differs from the reference", "Everywhere else, your letters match the reference.", 4_500_000, "INK"),
    ("612,339", "positions in your file", f"About {TOTAL / GENOME * 100:.2f}% of one copy — chips read only known variable spots.", TOTAL, "INK"),
    ("41", "markers this tool interprets", f"{41 / TOTAL * 100:.4f}% of your file — the well-studied ones.", 41, "ACC"),
]
LMAX = math.log10(GENOME)
grid = "".join(
    f'<span aria-hidden="true" style="position: absolute; left: {p / LMAX * 100:.2f}%; top: 0; bottom: 0; width: 1px; background: %%LINE%%"></span>'
    for p in range(1, 10))
ticks = "".join(
    f'<span style="position: absolute; left: {p / LMAX * 100:.2f}%; transform: translateX(-50%); font-family: %%MONO%%; font-size: 10px; color: %%MUTED%%">10<sup>{p}</sup></span>'
    for p in (3, 6, 9))
rows = []
for i, (num, lab, note, val, col) in enumerate(stages):
    w = math.log10(val) / LMAX * 100
    rows.append(f'''<div style="display: grid; grid-template-columns: minmax(0, 360px) minmax(0, 1fr); gap: 32px; align-items: center; padding: 20px 0; border-top: 1px solid %%LINE%%">
<div style="display: flex; flex-direction: column; gap: 4px"><span style="%%H%%; font-size: 36px; line-height: 1.05{"; color: %%ACCINK%%" if col == "ACC" else ""}">{num}</span><span style="font-size: 14px; font-weight: 500">{lab}</span><span style="font-size: 13px; line-height: 1.5; color: %%INK2%%">{note}</span></div>
<div style="position: relative; height: 28px">{grid}<div class="fill" style="position: absolute; left: 0; top: 8px; height: 12px; width: {w:.1f}%; border-radius: 6px; background: %%{col}%%; animation-delay: {200 + i * 220}ms"></div></div>
</div>''')

# ---- file by chromosome (sample, proportional to length; X weighted 0.6) ----
weights = [(n, ln * (0.6 if n == "X" else 1.0)) for n, ln, _ in CHR]
wsum = sum(w for _, w in weights)
counts = [(n, round(TOTAL * w / wsum)) for n, w in weights]
diff = TOTAL - sum(c for _, c in counts)
counts[0] = (counts[0][0], counts[0][1] + diff)
cmax = max(c for _, c in counts)


def chrow(n, c, i):
    return (f'<div style="display: grid; grid-template-columns: 40px minmax(0, 1fr) 64px; gap: 10px; align-items: center; height: 26px">'
            f'<span style="font-family: %%MONO%%; font-size: 11px; color: %%MUTED%%">{n}</span>'
            f'<span style="height: 8px; border-radius: 4px; background: %%FILL2%%; overflow: hidden"><span class="fill" style="display: block; height: 100%; width: {c / cmax * 100:.1f}%; border-radius: 4px; background: %%INK2%%; animation-delay: {i * 30}ms"></span></span>'
            f'<span style="font-family: %%MONO%%; font-size: 11px; color: %%INK2%%; text-align: right">{c:,}</span></div>')


half = 12
col1 = "".join(chrow(n, c, i) for i, (n, c) in enumerate(counts[:half]))
col2 = "".join(chrow(n, c, i + half) for i, (n, c) in enumerate(counts[half:]))

# ---- genotype mix (sample) ----
hom, het = 396796, 207583
nocall = TOTAL - hom - het
mix = [("Two of the same letter", "Homozygous — e.g. A/A. Both parents passed on the same letter here.", hom, "INK"),
       ("Two different letters", "Heterozygous — e.g. A/G. A different letter from each parent.", het, "ACC"),
       ("No call", "The chip couldn't read this spot clearly, so it's left blank — not guessed.", nocall, "LINE2")]
bar = "".join(
    f'<span class="fill" style="display: block; height: 100%; width: {v / TOTAL * 100:.2f}%; background: %%{c}%%; animation-delay: {300 + i * 150}ms"></span>'
    for i, (_, _, v, c) in enumerate(mix))
legend = "".join(
    f'<div style="display: grid; grid-template-columns: 12px minmax(0, 1fr) auto; gap: 12px; align-items: start; padding: 12px 0; border-top: 1px solid %%LINE%%">'
    f'<span style="width: 12px; height: 12px; border-radius: 3px; background: %%{c}%%; margin-top: 3px"></span>'
    f'<div><span style="font-size: 14px; font-weight: 500">{t}</span><p style="%%P%%; font-size: 13px; margin-top: 2px">{d}</p></div>'
    f'<span style="display: flex; flex-direction: column; align-items: flex-end; gap: 2px"><span style="font-family: %%MONO%%; font-size: 13px; color: %%INK%%">{v / TOTAL * 100:.1f}%</span><span style="font-family: %%MONO%%; font-size: 10px; color: %%MUTED%%">{v:,}</span></span></div>'
    for t, d, v, c in mix)

books = GENOME / 3_000_000
pages = TOTAL / 3000
shelf = "".join(
    f'<span style="width: 7px; height: {46 + (i * 7) % 14}px; border-radius: 2px; background: %%{"INK2" if i % 5 else "LINE2"}%%; opacity: {0.55 + (i % 3) * 0.15:.2f}"></span>'
    for i in range(34))
analogy = [
    (f'<div aria-hidden="true" style="height: 64px; display: flex; align-items: flex-end; gap: 3px">{shelf}</div>', f"≈ {books:,.0f} books", "One copy of your genome, printed at 3,000 letters a page and 1,000 pages a book."),
    ('<div aria-hidden="true" style="height: 64px; display: flex; align-items: flex-end"><span style="width: 44px; height: 58px; border-radius: 3px 6px 6px 3px; border: 1px solid %%INK2%%; box-sizing: border-box; position: relative"><span style="position: absolute; left: 0; bottom: 0; width: 100%; height: 20%; background: %%INK2%%; opacity: 0.5"></span></span></div>', f"≈ {pages:,.0f} pages", "Everything in your raw file — about a fifth of one of those books."),
    ('<div aria-hidden="true" style="height: 64px; display: flex; align-items: center; gap: 6px"><span style="width: 120px; height: 1px; background: %%INK2%%"></span><span style="width: 8px; height: 8px; border-radius: 50%; background: %%ACC%%"></span><span style="width: 40px; height: 1px; background: %%INK2%%"></span></div>', "Less than a line", "The 41 markers this tool reads, if you wrote them out one letter pair each."),
]
analogy_html = "".join(
    f'<div class="lift rise" style="%%CARD%%; padding: 22px; display: flex; flex-direction: column; gap: 12px; animation-delay: {i * 90}ms">{g}<span style="%%H%%; font-size: 26px; line-height: 1.1">{t}</span><p style="%%P%%; font-size: 13px">{d}</p></div>'
    for i, (g, t, d) in enumerate(analogy))

html = f'''<div style="background: %%BG%%; color: %%INK%%; font-family: %%SANS%%; -webkit-font-smoothing: antialiased">
%%SHELL:1:1%%
<main style="%%WRAP%%; padding-top: 48px; padding-bottom: 80px">
<section style="display: flex; flex-wrap: wrap; gap: 24px 40px; align-items: flex-end">
<div class="rise" style="flex: 999 1 560px; min-width: 0; display: flex; flex-direction: column; gap: 16px"><span style="%%EYEBROW%%">How DNA works · Your DNA, broken down</span><h1 style="%%H%%; font-size: 52px; line-height: 1.05; letter-spacing: -0.025em">From three billion letters to the 41 we read.</h1></div>
<p class="rise" style="%%P%%; flex: 1 1 360px; font-size: 15px; animation-delay: 80ms">Your genome is enormous, your file is a sliver of it, and this tool reads a sliver of that. Each step down is honest about what it leaves out.</p>
</section>
<section style="margin-top: 40px; %%CARD%%; padding: 8px 28px 24px">
{"".join(rows)}
<div style="display: grid; grid-template-columns: minmax(0, 360px) minmax(0, 1fr); gap: 32px; padding-top: 12px; border-top: 1px solid %%LINE%%"><span style="%%EYEBROW%%">Bars on a log scale · each line is ×10</span><div style="position: relative; height: 16px">{ticks}</div></div>
</section>
<section style="margin-top: 48px">
<span style="%%EYEBROW%%">If your genome were printed</span>
<div style="margin-top: 20px; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(320px, 100%), 1fr)); gap: 16px">{analogy_html}</div>
</section>
<section style="margin-top: 48px; display: flex; flex-wrap: wrap; gap: 16px; align-items: stretch">
<div style="flex: 3 1 560px; min-width: 0; %%CARD%%; padding: 24px">
<div style="display: flex; justify-content: space-between; align-items: baseline; gap: 12px; flex-wrap: wrap"><span style="%%EYEBROW%%; color: %%INK%%">Your file, by chromosome</span><span style="%%EYEBROW%%">612,339 lines · sample file</span></div>
<div style="margin-top: 16px; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr)); gap: 0 28px"><div>{col1}</div><div>{col2}</div></div>
<p style="%%P%%; font-size: 13px; margin-top: 14px; color: %%MUTED%%">Longer chromosomes carry more positions. Chips space them out — roughly one every few thousand letters.</p>
</div>
<div style="flex: 2 1 400px; min-width: 0; %%CARD%%; padding: 24px; display: flex; flex-direction: column">
<span style="%%EYEBROW%%; color: %%INK%%">What the letters look like</span>
<div aria-hidden="true" style="margin-top: 18px; height: 14px; border-radius: 7px; overflow: hidden; display: flex; background: %%FILL2%%">{bar}</div>
<div style="margin-top: 16px">{legend}</div>
<div style="margin-top: auto; padding-top: 16px; border-top: 1px solid %%LINE%%; display: flex; flex-direction: column; gap: 4px"><span style="font-size: 14px; font-weight: 500">Why 2 of 41 markers are missing</span><p style="%%P%%; font-size: 13px">Each company picks its own positions. One comparison found only about 110,000 read by all three big providers.</p><a href="https://www.biorxiv.org/content/10.1101/352732v1" target="_blank" rel="noopener" class="nudge" style="%%LINK%%; margin-top: 4px">SNP selection in consumer tests · bioRxiv preprint%%I:arrowur:13:ACCINK%%</a></div>
</div>
</section>
<section style="margin-top: 48px; border: 1px dashed %%LINE2%%; border-radius: 20px; padding: 28px; display: flex; flex-wrap: wrap; gap: 24px 40px; align-items: flex-start">
<div style="flex: 1 1 320px; display: flex; flex-direction: column; gap: 12px"><span style="%%EYEBROW%%">What you won't find here</span><h2 style="%%H%%; font-size: 30px; line-height: 1.15">No ethnicity pie chart.</h2></div>
<div style="flex: 2 1 480px; display: flex; flex-direction: column; gap: 12px">
<p style="%%P%%; font-size: 15px">Ethnicity percentages come from comparing hundreds of thousands of markers with a company's own reference groups. They're estimates, they change when those groups change, and 41 markers can't make one honestly.</p>
<p style="%%P%%">If you want one, your testing company's estimate is the right place — read it as a model, not a measurement. For a shared human story instead, see Origins.</p>
<a href="#" class="nudge-r" style="%%LINK%%">Go to Origins%%I:arrowr:13:ACCINK%%</a>
</div>
</section>
<div style="margin-top: 40px; display: flex; align-items: center; gap: 12px 24px; flex-wrap: wrap">
<span style="%%EYEBROW%%">Sources</span>
<a href="https://doi.org/10.1126/science.abj6987" target="_blank" rel="noopener" class="nudge" style="%%LINK%%">Nurk et al. · Science · 2022%%I:arrowur:13:ACCINK%%</a>
<a href="https://doi.org/10.1038/nature15393" target="_blank" rel="noopener" class="nudge" style="%%LINK%%">1000 Genomes Project · Nature · 2015%%I:arrowur:13:ACCINK%%</a>
<a href="https://www.genome.gov/about-genomics/educational-resources/fact-sheets/human-genomic-variation" target="_blank" rel="noopener" class="nudge" style="%%LINK%%">NHGRI · Human genomic variation%%I:arrowur:13:ACCINK%%</a>
</div>
<div style="margin-top: 24px; padding-top: 20px; border-top: 1px solid %%LINE%%; display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; font-size: 13px; line-height: 1.5; color: %%MUTED%%">
<span style="display: inline-flex; align-items: center; gap: 8px">%%I:shield:14:ACC%%Counted on this device. Nothing about your file leaves this tab.</span>
<span>Association, not destiny.</span>
</div>
</main>
</div>
'''
open("tpl_breakdown.html", "w").write(html)
print(len(html), counts[:3], nocall, round(books), round(pages))
