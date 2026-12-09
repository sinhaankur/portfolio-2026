"""Write tpl_radar.html — You vs. average (interactive population switch).

Frequencies (effect allele), checked Dec 2026:
 gnomAD genomes (v3/v4) unless noted; ALDH2 'all' = gnomAD exomes; ALDH2 eur/afr = NCBI ALFA;
 MC1R eur/afr = gnomAD exomes; HERC2 European is approximate (~0.76).
"""
import math, json

AX = [
    ("Lactase persistence", "MCM6 · rs4988235", "T", 1, {"all": 0.397, "eur": 0.635, "afr": 0.121}),
    ("Caffeine · inducible A", "CYP1A2 · rs762551", "A", 1, {"all": 0.673, "eur": 0.709, "afr": 0.605}),
    ("Blue-eye allele", "HERC2 · rs12913832", "G", 1, {"all": 0.487, "eur": 0.76, "afr": 0.126}),
    ("Bitter taster", "TAS2R38 · rs713598", "G", 1, {"all": 0.447, "eur": 0.404, "afr": 0.475}),
    ("Sun-sensitive", "IRF4 · rs12203592", "T", 1, {"all": 0.100, "eur": 0.168, "afr": 0.033}),
    ("Alcohol flush", "ALDH2 · rs671", "A", 0, {"all": 0.019, "eur": 0.0001, "afr": 0.0005}),
    ("Red-hair R151C", "MC1R · rs1805007", "T", 0, {"all": 0.048, "eur": 0.072, "afr": 0.013}),
]
W, H = 640, 560
CX, CY, R = 320, 280, 180
N = len(AX)


def pt(i, v):
    a = -math.pi / 2 + i * 2 * math.pi / N
    r = R * v / 2
    return CX + r * math.cos(a), CY + r * math.sin(a)


rings = []
for v in (0.5, 1, 1.5, 2):
    pts = " ".join(f"{x:.1f},{y:.1f}" for x, y in (pt(i, v) for i in range(N)))
    rings.append(f'<polygon points="{pts}" fill="none" stroke="%%LINE%%" stroke-width="1"></polygon>')
spokes = "".join(f'<line x1="{CX}" y1="{CY}" x2="{pt(i, 2)[0]:.1f}" y2="{pt(i, 2)[1]:.1f}" stroke="%%LINE%%" stroke-width="1"></line>' for i in range(N))
you_pts = " ".join(f"{x:.1f},{y:.1f}" for x, y in (pt(i, a[3]) for i, a in enumerate(AX)))
you_dots = "".join(f'<circle cx="{pt(i, a[3])[0]:.1f}" cy="{pt(i, a[3])[1]:.1f}" r="4" fill="%%ACC%%" stroke="%%BG%%" stroke-width="1.5"></circle>' for i, a in enumerate(AX))
ring_labels = "".join(
    f'<span style="position: absolute; left: {CX + 6}px; top: {CY - R * v / 2 - 8:.0f}px; font-family: %%MONO%%; font-size: 10px; color: %%MUTED%%">{v:g}</span>'
    for v in (1, 2))

labels = []
for i, (lab, rs, al, you, f) in enumerate(AX):
    a = -math.pi / 2 + i * 2 * math.pi / N
    x = CX + (R + 26) * math.cos(a)
    y = CY + (R + 26) * math.sin(a)
    c = math.cos(a)
    tx = "-50%" if abs(c) < 0.3 else ("0" if c > 0 else "-100%")
    ty = "-100%" if math.sin(a) < -0.9 else "-50%"
    align = "center" if abs(c) < 0.3 else ("left" if c > 0 else "right")
    labels.append(
        f'<span style="position: absolute; left: {x:.0f}px; top: {y:.0f}px; transform: translate({tx}, {ty}); text-align: {align}; display: flex; flex-direction: column; gap: 2px; white-space: nowrap">'
        f'<span style="font-size: 13px; font-weight: 500; color: %%INK%%">{lab}</span><span style="font-family: %%MONO%%; font-size: 10px; letter-spacing: 0.06em; color: %%MUTED%%">{rs.split(" · ")[0]} · {al} allele</span></span>')

js_axes = json.dumps([{"label": a[0], "rs": a[1], "al": a[2], "you": a[3], "f": a[4]} for a in AX])

html = f'''<div style="background: %%BG%%; color: %%INK%%; font-family: %%SANS%%; -webkit-font-smoothing: antialiased">
%%SHELL:0:4%%
<main style="%%WRAP%%; padding-top: 48px; padding-bottom: 80px">
<section style="display: flex; flex-wrap: wrap; gap: 24px 40px; align-items: flex-end">
<div class="rise" style="flex: 999 1 560px; min-width: 0; display: flex; flex-direction: column; gap: 16px"><span style="%%EYEBROW%%">You vs. average</span><h1 style="%%H%%; font-size: 52px; line-height: 1.05; letter-spacing: -0.025em">How many copies you carry — next to everyone else.</h1></div>
<p class="rise" style="%%P%%; flex: 1 1 360px; font-size: 15px; animation-delay: 80ms">Each spoke is one variant. Your shape counts your copies, from 0 to 2. The dashed shape is the average person — and “average” changes a lot depending on who you compare with.</p>
</section>
<section style="margin-top: 40px; display: flex; flex-wrap: wrap; gap: 40px; align-items: flex-start">
<div style="flex: 0 1 640px; min-width: 0; overflow-x: auto">
<div style="position: relative; width: {W}px; height: {H}px">
<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" fill="none" role="img" aria-label="Radar chart: your copies of seven variants compared with the average for the selected population" style="position: absolute; left: 0; top: 0">
{"".join(rings)}
{spokes}
<polygon class="rise" points="{{{{avgPoints}}}}" fill="%%INK2%%" fill-opacity="0.06" stroke="%%INK2%%" stroke-width="1.4" stroke-dasharray="4 4"></polygon>
<polygon class="rise" points="{you_pts}" fill="%%ACC%%" fill-opacity="0.18" stroke="%%ACC%%" stroke-width="2" stroke-linejoin="round" style="animation-delay: 200ms"></polygon>
{you_dots}
</svg>
{ring_labels}
{"".join(labels)}
</div>
</div>
<div style="flex: 1 1 400px; min-width: 0; display: flex; flex-direction: column; gap: 20px">
<div style="display: flex; flex-direction: column; gap: 10px">
<span style="%%EYEBROW%%">Compared with</span>
<div style="display: flex; gap: 8px; flex-wrap: wrap">
<sc-for list="{{{{pops}}}}" as="p" hint-placeholder-count="3">
<sc-if value="{{{{p.on}}}}" hint-placeholder-val="{{{{ false }}}}"><button class="chip" aria-pressed="true" onClick="{{{{p.pick}}}}" style="height: 36px; padding: 0 14px; border-radius: 999px; border: 1px solid %%INK%%; background: %%INK%%; color: %%BG%%; font-family: %%SANS%%; font-size: 13px; cursor: pointer">{{{{p.label}}}}</button></sc-if>
<sc-if value="{{{{p.off}}}}" hint-placeholder-val="{{{{ true }}}}"><button class="chip" aria-pressed="false" onClick="{{{{p.pick}}}}" style="height: 36px; padding: 0 14px; border-radius: 999px; border: 1px solid %%LINE%%; background: transparent; color: %%INK2%%; font-family: %%SANS%%; font-size: 13px; cursor: pointer">{{{{p.label}}}}</button></sc-if>
</sc-for>
</div>
<p style="%%P%%; font-size: 13px; color: %%MUTED%%">{{{{popNote}}}}</p>
</div>
<div style="display: flex; gap: 20px; flex-wrap: wrap">
<span style="display: inline-flex; align-items: center; gap: 8px; %%EYEBROW%%; color: %%INK%%"><span style="width: 18px; height: 10px; border-radius: 3px; background: %%ACC%%; opacity: 0.8"></span>You</span>
<span style="display: inline-flex; align-items: center; gap: 8px; %%EYEBROW%%; color: %%INK%%"><span style="width: 18px; border-top: 1.5px dashed %%INK2%%"></span>Average · {{{{popName}}}}</span>
</div>
<div style="%%CARD%%; padding: 8px 20px">
<div style="display: grid; grid-template-columns: minmax(0, 1fr) 64px 56px 92px; gap: 12px; padding: 12px 0; border-bottom: 1px solid %%LINE%%; %%EYEBROW%%"><span>Variant</span><span>You</span><span>Avg</span><span style="text-align: right">Share you</span></div>
<sc-for list="{{{{rows}}}}" as="r" hint-placeholder-count="7">
<div class="row" style="display: grid; grid-template-columns: minmax(0, 1fr) 64px 56px 92px; gap: 12px; padding: 12px 0; border-bottom: 1px solid %%LINE%%; align-items: center">
<span style="display: flex; flex-direction: column; gap: 2px; min-width: 0"><span style="font-size: 14px; font-weight: 500">{{{{r.label}}}}</span><span style="%%MONOS%%; font-size: 10px; color: %%MUTED%%">{{{{r.rs}}}}</span></span>
<span style="display: inline-flex; gap: 4px"><sc-if value="{{{{r.d1}}}}" hint-placeholder-val="{{{{ true }}}}"><span style="width: 10px; height: 10px; border-radius: 50%; background: %%ACC%%"></span></sc-if><sc-if value="{{{{r.d1off}}}}" hint-placeholder-val="{{{{ false }}}}"><span style="width: 10px; height: 10px; border-radius: 50%; border: 1.5px solid %%LINE2%%; box-sizing: border-box"></span></sc-if><sc-if value="{{{{r.d2}}}}" hint-placeholder-val="{{{{ false }}}}"><span style="width: 10px; height: 10px; border-radius: 50%; background: %%ACC%%"></span></sc-if><sc-if value="{{{{r.d2off}}}}" hint-placeholder-val="{{{{ true }}}}"><span style="width: 10px; height: 10px; border-radius: 50%; border: 1.5px solid %%LINE2%%; box-sizing: border-box"></span></sc-if></span>
<span style="font-family: %%MONO%%; font-size: 13px; color: %%INK2%%">{{{{r.avg}}}}</span>
<span style="font-family: %%MONO%%; font-size: 13px; color: %%INK%%; text-align: right">{{{{r.share}}}}</span>
</div>
</sc-for>
<p style="margin: 0; padding: 12px 0 8px; font-size: 12px; line-height: 1.5; color: %%MUTED%%">“Share you” is the estimated share of this group with exactly your genotype, worked out from allele frequencies (assuming random mating).</p>
</div>
</div>
</section>
<section style="margin-top: 48px; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(320px, 100%), 1fr)); gap: 16px">
<article class="lift" style="%%CARD%%; padding: 24px; display: flex; flex-direction: column; gap: 10px"><span style="%%EYEBROW%%">Read it like this</span><h3 style="%%H%%; font-size: 22px; line-height: 1.25">Copies, not scores</h3><p style="%%P%%">Each spoke counts letters, 0 to 2. Further out isn't better or worse — it's just more copies of that particular variant.</p></article>
<article class="lift" style="%%CARD%%; padding: 24px; display: flex; flex-direction: column; gap: 10px"><span style="%%EYEBROW%%">Try switching groups</span><h3 style="%%H%%; font-size: 22px; line-height: 1.25">“Average” is a choice</h3><p style="%%P%%">Lactase persistence is common in European samples and rare in African and East Asian ones. The same genotype can look ordinary or unusual depending on the comparison.</p></article>
<article class="lift" style="%%CARD%%; padding: 24px; display: flex; flex-direction: column; gap: 10px"><span style="%%EYEBROW%%">Where the numbers come from</span><h3 style="%%H%%; font-size: 22px; line-height: 1.25">Open databases, with gaps</h3><p style="%%P%%">gnomAD genomes, plus gnomAD exomes and NCBI ALFA where genomes didn't cover a group. gnomAD's “everyone” leans European, so read it as a rough guide.</p><a href="https://gnomad.broadinstitute.org/" target="_blank" rel="noopener" class="nudge" style="%%LINK%%; margin-top: 4px">gnomAD%%I:arrowur:13:ACCINK%%</a></article>
</section>
<div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid %%LINE%%; display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; font-size: 13px; line-height: 1.5; color: %%MUTED%%">
<span style="display: inline-flex; align-items: center; gap: 8px">%%I:shield:14:ACC%%Compared on this device. The frequency table ships with the page; nothing is looked up.</span>
<span>Frequencies checked Dec 2026 · association, not destiny.</span>
</div>
</main>
</div>
---SCRIPT---
class Component extends DCLogic {{
  constructor(props) {{
    super(props);
    this.state = {{ pop: 'all' }};
  }}
  renderVals() {{
    const pop = this.state.pop;
    const AX = {js_axes};
    const cx = {CX}, cy = {CY}, R = {R}, n = AX.length;
    const pt = (i, v) => {{
      const a = -Math.PI / 2 + i * 2 * Math.PI / n;
      const r = R * v / 2;
      return (cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1);
    }};
    const avgPoints = AX.map((a, i) => pt(i, 2 * a.f[pop])).join(' ');
    const fmt = (x) => x < 0.01 ? '<1%' : Math.round(x * 100) + '%';
    const rows = AX.map((a) => {{
      const p = a.f[pop];
      const share = a.you === 0 ? (1 - p) * (1 - p) : (a.you === 1 ? 2 * p * (1 - p) : p * p);
      return {{
        label: a.label, rs: a.rs,
        d1: a.you >= 1, d1off: a.you < 1, d2: a.you >= 2, d2off: a.you < 2,
        avg: (2 * p).toFixed(2), share: fmt(share)
      }};
    }});
    const meta = {{
      all: ['Everyone in gnomAD', 'All samples pooled. Most are of European ancestry, so this skews European.'],
      eur: ['European', 'gnomAD non-Finnish European samples, the largest single group.'],
      afr: ['African', 'gnomAD African and African American samples.']
    }};
    const pops = ['all', 'eur', 'afr'].map((id) => ({{
      id: id, label: meta[id][0], on: id === pop, off: id !== pop,
      pick: () => this.setState({{ pop: id }})
    }}));
    return {{ avgPoints: avgPoints, rows: rows, pops: pops, popName: meta[pop][0], popNote: meta[pop][1] }};
  }}
}}
'''
open("tpl_radar.html", "w").write(html)
print(len(html))
