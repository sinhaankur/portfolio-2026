"""Write tpl_engine.html (How the engine works) and tpl_inherit.html (Inheritance, interactive)."""
import json

# ---------------- Engine diagram (absolute host, per diagrams.md) ----------------
CARD_W, CARD_H, TOP = 160, 112, 92
LEFTS = [32, 256, 480, 704, 928]
STEPS = [("file", "Your file", ".txt or .csv you chose"),
         ("cpu", "Detect &amp; parse", "Spot the format, read each line"),
         ("search", "Match", "Find the 41 curated rsIDs"),
         ("book", "Interpret", "Genotype to card, with evidence"),
         ("sparkles", "Show", "Cards, sources and your plan")]


def arrow(i, x, y, n, label):
    return (f'<svg role="img" aria-label="{label}" width="{n}" height="8" viewBox="0 0 {n} 8" preserveAspectRatio="none" '
            f'style="position: absolute; left: {x}px; top: {y - 4}px; width: {n}px; height: 8px; overflow: visible; fill: none; stroke: %%INK2%%; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round">'
            f'<defs><marker id="dc-arrow-head-filled-{i}" orient="auto" markerWidth="5" markerHeight="5" refX="2" refY="2" overflow="visible">'
            f'<path d="M0 0 L4 2 L0 4 Z" fill="%%INK2%%" stroke="none" style="stroke: none; fill: %%INK2%%; fill: context-stroke"></path></marker></defs>'
            f'<path d="M 0 4 L {n - 3} 4" marker-end="url(#dc-arrow-head-filled-{i})"></path></svg>')


els = []
# band first
els.append('<div style="position: absolute; left: 0; top: 0; width: 1120px; height: 248px; box-sizing: border-box; border: 1px dashed %%LINE2%%; border-radius: 20px; background: %%FILL%%"></div>')
# arrows
cy = TOP + CARD_H // 2
names = ["your file", "Detect and parse", "Match", "Interpret", "Show"]
for i in range(4):
    x = LEFTS[i] + CARD_W
    n = LEFTS[i + 1] - x - 1
    els.append(arrow(i + 1, x, cy, n, f"From {names[i]} to {names[i + 1]}"))
# dashed line band -> servers
els.append('<svg role="img" aria-label="No connection from this tab to any server" width="8" height="60" viewBox="0 0 8 60" preserveAspectRatio="none" '
           'style="position: absolute; left: 556px; top: 248px; width: 8px; height: 60px; overflow: visible; fill: none; stroke: %%MUTED%%; stroke-width: 1.5; stroke-linecap: round; stroke-dasharray: 3 5">'
           '<path d="M 4 0 L 4 60"></path></svg>')
# cards
for (ic, t, d), x in zip(STEPS, LEFTS):
    els.append(f'<div class="rise" style="position: absolute; left: {x}px; top: {TOP}px; width: {CARD_W}px; height: {CARD_H}px; box-sizing: border-box; padding: 12px; '
               f'display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; text-align: center; background: %%BG%%; border: 1px solid %%LINE%%; border-radius: 14px; '
               f'font-size: 13px; line-height: 18px; color: %%INK2%%; animation-delay: {LEFTS.index(x) * 90}ms">%%I:{ic}:18:INK%%<span><b style="font-weight: 500; color: %%INK%%; font-size: 14px">{t}</b><br>{d}</span></div>')
els.append('<div style="position: absolute; left: 480px; top: 308px; width: 160px; height: 64px; box-sizing: border-box; padding: 8px; display: flex; align-items: center; justify-content: center; gap: 8px; text-align: center; '
           'border: 1px dashed %%LINE2%%; border-radius: 14px; font-size: 13px; line-height: 18px; color: %%MUTED%%">%%I:x:16:MUTED%%<span><b style="font-weight: 500; color: %%INK2%%">Servers</b><br>none exist</span></div>')
# labels last
els.append('<div style="position: absolute; left: 24px; top: 22px; display: inline-flex; align-items: center; gap: 8px; %%EYEBROW%%; color: %%INK%%">%%I:shield:14:ACC%%This tab · your device</div>')
els.append('<div style="position: absolute; left: 572px; top: 270px; width: 88px; font-size: 13px; line-height: 16px; color: %%INK2%%">0 requests</div>')
diagram = "\n".join(els)

fmts = [("23andMe", "Tab-separated, one genotype column", "# rsid      chromosome  position   genotype\nrs4988235   2           136608646  AG"),
        ("AncestryDNA", "Tab-separated, two allele columns", "rsid        chromosome  position   allele1  allele2\nrs4988235   2           136608646  A        G"),
        ("MyHeritage", "Comma-separated, quoted fields", 'RSID,CHROMOSOME,POSITION,RESULT\n"rs4988235","2","136608646","AG"')]
fmt_html = "".join(
    f'''<article class="lift" style="%%CARD%%; padding: 22px; display: flex; flex-direction: column; gap: 12px; min-width: 0"><div style="display: flex; justify-content: space-between; align-items: baseline; gap: 12px; flex-wrap: wrap"><span style="font-size: 15px; font-weight: 500">{n}</span><span style="%%EYEBROW%%">{d}</span></div><pre style="margin: 0; padding: 14px; border-radius: 12px; background: %%BG%%; border: 1px solid %%LINE%%; font-family: %%MONO%%; font-size: 11px; line-height: 1.7; color: %%INK2%%; white-space: pre; overflow-x: auto">{c}</pre></article>'''
    for n, d, c in fmts)

guar = [("Nothing leaves", "No request is made after you choose a file. The Network panel will show it."),
        ("Nothing is saved", "Your genome lives in this tab's memory. Close it, or press Clear genome, and it's gone."),
        ("Everything is cited", "Every card's wording links to the paper or database it came from.")]
guar_html = "".join(
    f'<div style="display: flex; gap: 12px; align-items: flex-start; flex: 1 1 280px; min-width: 0"><span style="width: 28px; height: 28px; border-radius: 50%; background: %%INK%%; display: flex; align-items: center; justify-content: center; flex: none">%%I:check:14:BG%%</span><div><span style="font-size: 15px; font-weight: 500">{t}</span><p style="%%P%%; margin-top: 4px">{d}</p></div></div>'
    for t, d in guar)

engine = f'''<div style="background: %%BG%%; color: %%INK%%; font-family: %%SANS%%; -webkit-font-smoothing: antialiased">
%%SHELL:1:0%%
<main style="%%WRAP%%; padding-top: 48px; padding-bottom: 80px">
<section style="display: flex; flex-wrap: wrap; gap: 24px 40px; align-items: flex-end">
<div class="rise" style="flex: 999 1 560px; min-width: 0; display: flex; flex-direction: column; gap: 16px"><span style="%%EYEBROW%%">How the engine works</span><h1 style="%%H%%; font-size: 52px; line-height: 1.05; letter-spacing: -0.025em">Five steps. One tab. Zero servers.</h1></div>
<p class="rise" style="%%P%%; flex: 1 1 360px; font-size: 15px; animation-delay: 80ms">Everything below runs inside your browser, on your device. This is what happens between choosing a file and seeing your cards.</p>
</section>
<section style="margin-top: 40px; overflow-x: auto">
<div style="position: relative; width: 1120px; height: 380px">
{diagram}
</div>
</section>
<section style="margin-top: 56px">
<div style="display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; flex-wrap: wrap"><div style="display: flex; flex-direction: column; gap: 12px"><span style="%%EYEBROW%%">Step 2, up close</span><h2 style="%%H%%; font-size: 32px; line-height: 1.15">Three file formats, one shape inside</h2></div><p style="%%P%%; max-width: 420px">Each provider writes the same facts slightly differently. The parser reads the first lines to tell which one it has, then turns every row into rsID, position and two letters.</p></div>
<div style="margin-top: 24px; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr)); gap: 16px">{fmt_html}</div>
</section>
<section style="margin-top: 56px">
<span style="%%EYEBROW%%">What this design promises</span>
<div style="margin-top: 20px; display: flex; flex-wrap: wrap; gap: 24px 40px">{guar_html}</div>
</section>
<div style="margin-top: 48px; padding-top: 20px; border-top: 1px solid %%LINE%%; display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; font-size: 13px; line-height: 1.5; color: %%MUTED%%">
<span style="display: inline-flex; align-items: center; gap: 8px">%%I:shield:14:ACC%%Static site. The engine and its reference table ship with the page.</span>
<span>Association, not destiny.</span>
</div>
</main>
</div>
'''
open("tpl_engine.html", "w").write(engine)

# ---------------- Inheritance (interactive) ----------------
M = [
    {"name": "Eye colour", "gene": "HERC2 · rs12913832", "alleles": ["A", "G"], "you": "AG",
     "outcomes": {"AA": "Brown most likely", "AG": "Brown or hazel most likely", "GG": "Blue most likely"},
     "caveat": "Eye colour involves many genes, so read these as tendencies, not certainties."},
    {"name": "Lactose", "gene": "MCM6 · rs4988235", "alleles": ["C", "T"], "you": "CT",
     "outcomes": {"CC": "Likely to lose lactase as an adult", "CT": "Likely to keep digesting milk", "TT": "Likely to keep digesting milk"},
     "caveat": "This variant explains lactase persistence mainly in Europe; other variants do the same job elsewhere."},
    {"name": "Alcohol flush", "gene": "ALDH2 · rs671", "alleles": ["G", "A"], "you": "GG",
     "outcomes": {"GG": "No flush variant", "GA": "Likely to flush after drinking", "AA": "Strong flush, very little ALDH2 activity"},
     "caveat": "One copy of the A allele is usually enough to cause flushing."},
]

BTN_ON = 'height: 40px; padding: 0 14px; border-radius: 999px; border: 1px solid %%INK%%; background: %%INK%%; color: %%BG%%; font-family: %%SANS%%; font-size: 13px; cursor: pointer'
BTN_OFF = 'height: 40px; padding: 0 14px; border-radius: 999px; border: 1px solid %%LINE%%; background: transparent; color: %%INK2%%; font-family: %%SANS%%; font-size: 13px; cursor: pointer'


def toggle(listname, var, label_field, mono=False):
    ff = "font-family: %%MONO%%; letter-spacing: 0.04em; " if mono else ""
    return (f'<sc-for list="{{{{{listname}}}}}" as="{var}" hint-placeholder-count="3">'
            f'<sc-if value="{{{{{var}.on}}}}" hint-placeholder-val="{{{{ false }}}}"><button class="chip" aria-pressed="true" onClick="{{{{{var}.pick}}}}" style="{ff}{BTN_ON}">{{{{{var}.{label_field}}}}}</button></sc-if>'
            f'<sc-if value="{{{{{var}.off}}}}" hint-placeholder-val="{{{{ true }}}}"><button class="chip" aria-pressed="false" onClick="{{{{{var}.pick}}}}" style="{ff}{BTN_OFF}">{{{{{var}.{label_field}}}}}</button></sc-if>'
            f'</sc-for>')


CELL = "height: 92px; border-radius: 14px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px"
HEAD = "height: 92px; border-radius: 14px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; font-family: %%MONO%%; font-size: 22px"
punnett = f'''<div style="display: grid; grid-template-columns: 72px repeat(2, minmax(0, 1fr)); gap: 10px">
<div style="{HEAD}; height: 72px"></div>
<div style="{HEAD}; height: 72px; border: 1px solid %%ACC%%; color: %%INK%%">{{{{y0}}}}<span style="%%EYEBROW%%; font-size: 9px">from you</span></div>
<div style="{HEAD}; height: 72px; border: 1px solid %%ACC%%; color: %%INK%%">{{{{y1}}}}<span style="%%EYEBROW%%; font-size: 9px">from you</span></div>
<div style="{HEAD}; width: 72px; border: 1px solid %%LINE2%%; color: %%INK2%%">{{{{o0}}}}<span style="%%EYEBROW%%; font-size: 9px">other</span></div>
<div class="pop" style="{CELL}; background: %%BG%%; border: 1px solid %%LINE%%"><span style="font-family: %%MONO%%; font-size: 20px; color: %%INK%%">{{{{c0}}}}</span><span style="%%EYEBROW%%">25%</span></div>
<div class="pop" style="{CELL}; background: %%BG%%; border: 1px solid %%LINE%%; animation-delay: 80ms"><span style="font-family: %%MONO%%; font-size: 20px; color: %%INK%%">{{{{c1}}}}</span><span style="%%EYEBROW%%">25%</span></div>
<div style="{HEAD}; width: 72px; border: 1px solid %%LINE2%%; color: %%INK2%%">{{{{o1}}}}<span style="%%EYEBROW%%; font-size: 9px">other</span></div>
<div class="pop" style="{CELL}; background: %%BG%%; border: 1px solid %%LINE%%; animation-delay: 160ms"><span style="font-family: %%MONO%%; font-size: 20px; color: %%INK%%">{{{{c2}}}}</span><span style="%%EYEBROW%%">25%</span></div>
<div class="pop" style="{CELL}; background: %%BG%%; border: 1px solid %%LINE%%; animation-delay: 240ms"><span style="font-family: %%MONO%%; font-size: 20px; color: %%INK%%">{{{{c3}}}}</span><span style="%%EYEBROW%%">25%</span></div>
</div>'''

outcomes = '''<sc-for list="{{outcomes}}" as="r" hint-placeholder-count="2">
<div style="display: grid; grid-template-columns: 56px 120px minmax(0, 1fr) 48px; gap: 14px; align-items: center; padding: 12px 0; border-top: 1px solid %%LINE%%">
<span style="font-family: %%MONO%%; font-size: 15px; color: %%INK%%">{{r.g}}</span>
<span style="display: flex; gap: 4px"><sc-for list="{{r.segs}}" as="s" hint-placeholder-count="4"><sc-if value="{{s.on}}" hint-placeholder-val="{{ true }}"><span style="flex: 1; height: 8px; border-radius: 4px; background: %%ACC%%"></span></sc-if><sc-if value="{{s.off}}" hint-placeholder-val="{{ false }}"><span style="flex: 1; height: 8px; border-radius: 4px; background: %%FILL2%%"></span></sc-if></sc-for></span>
<span style="font-size: 14px; color: %%INK2%%">{{r.text}}</span>
<span style="font-family: %%MONO%%; font-size: 13px; color: %%INK%%; text-align: right">{{r.pct}}</span>
</div>
</sc-for>'''

explain = [("Two copies, one from each parent", "Every marker in your file is a pair. One letter came from each of your parents."),
           ("A fresh coin toss every time", "Each child gets one of your two letters at random — which is why siblings differ."),
           ("Tendency, not destiny", "Most traits depend on many markers and on life. These squares show odds for one letter.")]
exp_html = "".join(
    f'<article class="lift" style="%%CARD%%; padding: 22px; display: flex; flex-direction: column; gap: 8px"><span style="font-family: %%MONO%%; font-size: 11px; letter-spacing: 0.16em; color: %%MUTED%%">0{i+1}</span><h3 style="%%H%%; font-size: 22px; line-height: 1.25">{t}</h3><p style="%%P%%">{d}</p></article>'
    for i, (t, d) in enumerate(explain))

inherit = f'''<div style="background: %%BG%%; color: %%INK%%; font-family: %%SANS%%; -webkit-font-smoothing: antialiased">
%%SHELL:1:3%%
<main style="%%WRAP%%; padding-top: 48px; padding-bottom: 80px">
<section style="display: flex; flex-wrap: wrap; gap: 24px 40px; align-items: flex-end">
<div class="rise" style="flex: 999 1 560px; min-width: 0; display: flex; flex-direction: column; gap: 16px"><span style="%%EYEBROW%%">Inheritance</span><h1 style="%%H%%; font-size: 52px; line-height: 1.05; letter-spacing: -0.025em">You pass on one of your two letters. Which one is a coin toss.</h1></div>
<p class="rise" style="%%P%%; flex: 1 1 360px; font-size: 15px; animation-delay: 80ms">Pick a marker from your file and a genotype for the other parent. The square shows every combination a child could get — each one equally likely.</p>
</section>
<section style="margin-top: 40px; %%CARD%%; padding: 32px; display: flex; flex-wrap: wrap; gap: 40px">
<div style="flex: 1 1 320px; min-width: 0; display: flex; flex-direction: column; gap: 28px">
<div style="display: flex; flex-direction: column; gap: 10px"><span style="%%EYEBROW%%">1 · Pick a marker</span><div style="display: flex; gap: 8px; flex-wrap: wrap">{toggle("markers", "mk", "name")}</div></div>
<div style="display: flex; flex-direction: column; gap: 8px"><span style="%%EYEBROW%%">Your genotype</span><div style="display: flex; align-items: baseline; gap: 12px; flex-wrap: wrap"><span style="font-family: %%MONO%%; font-size: 28px; color: %%INK%%">{{{{youG}}}}</span><span style="%%MONOS%%; color: %%MUTED%%">{{{{gene}}}}</span></div></div>
<div style="display: flex; flex-direction: column; gap: 10px"><span style="%%EYEBROW%%">2 · The other parent</span><div style="display: flex; gap: 8px; flex-wrap: wrap">{toggle("others", "ot", "g", mono=True)}</div><p style="%%P%%; font-size: 13px; color: %%MUTED%%">Not in your file — a what-if.</p></div>
<p style="%%P%%; font-size: 13px; padding-top: 16px; border-top: 1px solid %%LINE%%">{{{{caveat}}}}</p>
</div>
<div style="flex: 2 1 520px; min-width: 0; display: flex; flex-direction: column; gap: 24px">
{punnett}
<div><span style="%%EYEBROW%%">Each child · {{{{name}}}}</span><div style="margin-top: 10px">{outcomes}</div></div>
</div>
</section>
<section style="margin-top: 48px; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(320px, 100%), 1fr)); gap: 16px">{exp_html}</section>
<div style="margin-top: 32px; display: flex; align-items: center; gap: 12px 24px; flex-wrap: wrap">
<span style="%%EYEBROW%%">Sources</span>
<a href="https://pubmed.ncbi.nlm.nih.gov/18252222/" target="_blank" rel="noopener" class="nudge" style="%%LINK%%">Sturm et al. · eye colour · 2008%%I:arrowur:13:ACCINK%%</a>
<a href="https://pubmed.ncbi.nlm.nih.gov/19714206/" target="_blank" rel="noopener" class="nudge" style="%%LINK%%">Itan et al. · lactase · 2009%%I:arrowur:13:ACCINK%%</a>
<a href="https://pubmed.ncbi.nlm.nih.gov/19320537/" target="_blank" rel="noopener" class="nudge" style="%%LINK%%">Brooks et al. · ALDH2 · 2009%%I:arrowur:13:ACCINK%%</a>
</div>
</main>
</div>
---SCRIPT---
class Component extends DCLogic {{
  constructor(props) {{
    super(props);
    this.state = {{ m: 0, o: 1 }};
  }}
  renderVals() {{
    const M = {json.dumps(M)};
    const m = M[this.state.m];
    const A = m.alleles;
    const opts = [A[0] + A[0], A[0] + A[1], A[1] + A[1]];
    const other = opts[this.state.o];
    const you = m.you;
    const norm = (a, b) => (A.indexOf(a) <= A.indexOf(b)) ? a + b : b + a;
    const show = (g) => g[0] + '/' + g[1];
    const cells = [];
    [other[0], other[1]].forEach((r) => [you[0], you[1]].forEach((c) => cells.push(norm(r, c))));
    const counts = {{}};
    cells.forEach((g) => {{ counts[g] = (counts[g] || 0) + 1; }});
    const outcomes = opts.filter((g) => counts[g]).map((g) => ({{
      g: show(g), pct: (counts[g] * 25) + '%', text: m.outcomes[g],
      segs: [0, 1, 2, 3].map((i) => ({{ on: i < counts[g], off: i >= counts[g] }}))
    }}));
    const markers = M.map((x, i) => ({{ name: x.name, on: i === this.state.m, off: i !== this.state.m, pick: () => this.setState({{ m: i, o: 1 }}) }}));
    const others = opts.map((g, i) => ({{ g: show(g), on: i === this.state.o, off: i !== this.state.o, pick: () => this.setState({{ o: i }}) }}));
    return {{
      markers: markers, others: others, gene: m.gene, name: m.name, caveat: m.caveat, youG: show(you),
      y0: you[0], y1: you[1], o0: other[0], o1: other[1],
      c0: show(cells[0]), c1: show(cells[1]), c2: show(cells[2]), c3: show(cells[3]), outcomes: outcomes
    }};
  }}
}}
'''
open("tpl_inherit.html", "w").write(inherit)
print(len(engine), len(inherit))
