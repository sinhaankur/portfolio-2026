"""Write tpl_stress.html: Traits · Stress vs skin."""


def geno(opts, you):
    cells = []
    for g, lab in opts:
        me = g == you
        tag = ('<span style="position: absolute; top: -10px; left: 10px; display: inline-flex; align-items: center; height: 20px; padding: 0 8px; '
               'border-radius: 999px; background: %%INK%%; color: %%BG%%; font-family: %%MONO%%; font-size: 9px; letter-spacing: 0.16em; text-transform: uppercase">You</span>') if me else ""
        cells.append(
            f'<div style="position: relative; border: 1px solid {"%%INK%%" if me else "%%LINE%%"}; border-radius: 12px; padding: 12px; '
            f'background: {"%%BG%%" if me else "transparent"}; display: flex; flex-direction: column; gap: 4px">{tag}'
            f'<span style="font-family: %%MONO%%; font-size: 15px; color: {"%%INK%%" if me else "%%INK2%%"}">{g}</span>'
            f'<span style="font-size: 12px; line-height: 1.35; color: {"%%INK2%%" if me else "%%MUTED%%"}">{lab}</span></div>')
    return ('<div style="margin-top: 4px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px">' + "".join(cells) + '</div>')


def research(rows):
    out = []
    for name, url, kind, finding in rows:
        out.append(f'<div style="display: flex; flex-direction: column; gap: 3px"><a href="{url}" target="_blank" rel="noopener" class="nudge" style="%%LINK%%">{name}%%I:arrowur:13:ACCINK%%</a>'
                   f'<p style="%%P%%; font-size: 13px">{finding}</p></div>')
    return ('<div style="margin-top: auto; padding-top: 16px; border-top: 1px solid %%LINE%%; display: flex; flex-direction: column; gap: 12px">'
            '<span style="%%EYEBROW%%">What the research found</span>' + "".join(out) + '</div>')


def card(label, ev, title, opts, you, text, rows, delay):
    return f'''<article class="lift rise" style="%%CARD%%; padding: 24px; display: flex; flex-direction: column; gap: 14px; animation-delay: {delay}ms">
<div style="display: flex; justify-content: space-between; align-items: center; gap: 12px"><span style="%%EYEBROW%%">{label}</span>%%EV:{ev}%%</div>
<h3 style="%%H%%; font-size: 24px; line-height: 1.2">{title}</h3>
{geno(opts, you)}
<p style="%%P%%">{text}</p>
{research(rows)}
</article>'''


stress = [
    card("COMT · rs4680", 1, "A middle version of a dopamine-clearing enzyme",
         [("G/G", "Val/Val"), ("A/G", "Val/Met"), ("A/A", "Met/Met")], "A/G",
         "Met makes a less active form of COMT, which clears dopamine in the front of the brain. That part is solid. Claims that it makes you a “worrier” or a “warrior” under stress are not.",
         [("Chen et al. · Am J Hum Genet · 2004", "https://pubmed.ncbi.nlm.nih.gov/15457404/", "PubMed", "In 108 brains, Val158Met changed COMT protein and activity levels."),
          ("Lee &amp; Prescott · meta-analysis · 2014", "https://pubmed.ncbi.nlm.nih.gov/24300663/", "PubMed", "27 studies, nearly 16,000 people: no overall link with anxiety traits.")], 0),
    card("OXTR · rs53576", 1, "Sold as a “stress-buffering” gene. The evidence disagrees.",
         [("G/G", "Most studied"), ("A/G", "One A"), ("A/A", "Two A")], "A/G",
         "Early studies tied G/G to empathy and to coping better with support. When the results were pooled, no reliable effect showed up — though a later re-analysis disputes that. So we show it, and say so.",
         [("Bakermans-Kranenburg &amp; van IJzendoorn · 2014", "https://pubmed.ncbi.nlm.nih.gov/?term=A+sociability+gene+meta-analysis+oxytocin+receptor+genotype", "PubMed", "Meta-analysis: no significant link between rs53576 and social behaviour."),
          ("Li et al. · PLoS One · 2015", "https://doi.org/10.1371/journal.pone.0131820", "DOI", "Re-pooled with newer studies: a small effect on general sociality, none on close relationships.")], 80),
]
skin = [
    card("MC1R · rs1805007", 3, "No copy of the main red-hair variant",
         [("C/C", "No R151C"), ("C/T", "One copy"), ("T/T", "Two copies")], "C/C",
         "R151C is one of the strongest MC1R variants behind red hair, fair skin and poor tanning. You carry none — though MC1R has other variants this tool doesn't read.",
         [("Valverde et al. · Nature Genetics · 1995", "https://pubmed.ncbi.nlm.nih.gov/7581459/", "PubMed", "MC1R variants in over 80% of people with red hair or poorly tanning fair skin; under 4% of good tanners.")], 40),
    card("IRF4 · rs12203592", 3, "Probably a little more sun-sensitive",
         [("C/C", "Most common"), ("C/T", "One T"), ("T/T", "Two T")], "C/T",
         "The T allele is linked to lighter skin, more freckles and a weaker tanning response in large studies of people of European ancestry. Everyday sun advice stays the same.",
         [("Han et al. · PLoS Genetics · 2008", "https://pubmed.ncbi.nlm.nih.gov/18483556/", "PubMed", "In over 10,000 people, rs12203592 was tied to hair, skin and eye colour and to tanning response.")], 120),
]

chips = ["All traits", "Diet", "Fitness", "Skin", "Wellness", "Stress vs skin"]
chip_html = "".join(
    f'<button class="chip" aria-pressed="{"true" if c == "Stress vs skin" else "false"}" style="height: 36px; padding: 0 14px; border-radius: 999px; '
    f'border: 1px solid {"%%INK%%" if c == "Stress vs skin" else "%%LINE%%"}; background: {"%%INK%%" if c == "Stress vs skin" else "transparent"}; '
    f'color: {"%%BG%%" if c == "Stress vs skin" else "%%INK2%%"}; font-family: %%SANS%%; font-size: 13px; cursor: pointer">{c}</button>'
    for c in chips)


def col_head(icon, title, sub):
    return (f'<div style="display: flex; align-items: center; gap: 14px; margin-bottom: 16px"><span style="width: 44px; height: 44px; border-radius: 50%; border: 1px solid %%LINE%%; '
            f'display: flex; align-items: center; justify-content: center; flex: none">%%I:{icon}:20:INK%%</span><div style="display: flex; flex-direction: column; gap: 4px">'
            f'<span style="%%H%%; font-size: 28px; line-height: 1.1">{title}</span><span style="%%EYEBROW%%">{sub}</span></div></div>')


flow = [("Stress", "Exams, deadlines, short sleep"), ("Stress hormones", "Cortisol and other signals rise"),
        ("Slower barrier repair", "Skin holds water less well and heals more slowly"), ("Flare-ups", "Eczema and psoriasis can worsen")]
flow_html = []
for i, (t, d) in enumerate(flow):
    flow_html.append(f'<div class="rise" style="flex: 1 1 200px; min-width: 0; display: flex; flex-direction: column; gap: 8px; animation-delay: {200 + i*120}ms">'
                     f'<span style="font-family: %%MONO%%; font-size: 11px; letter-spacing: 0.16em; color: %%MUTED%%">0{i+1}</span>'
                     f'<span style="font-size: 16px; font-weight: 500">{t}</span><span style="font-size: 13px; line-height: 1.5; color: %%INK2%%">{d}</span></div>')
    if i < len(flow) - 1:
        flow_html.append('<svg width="40" height="12" viewBox="0 0 40 12" fill="none" aria-hidden="true" style="flex: none; margin-top: 30px"><path class="march" d="M1 6h32" stroke="%%LINE2%%" stroke-width="1.4" stroke-dasharray="1.5 5" stroke-linecap="round"></path><path d="m32 2 4 4-4 4" stroke="%%INK2%%" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"></path></svg>')

never = [("A skin-cancer risk score", "MC1R and IRF4 are linked to skin-cancer risk, but four markers can't score it. A dermatologist can."),
         ("A mental-health assessment", "No marker here diagnoses stress, anxiety or anything else."),
         ("A reason to change treatment", "Talk to your doctor before changing anything because of a DNA result.")]
never_html = "".join(
    f'<div style="display: flex; gap: 12px; align-items: flex-start; flex: 1 1 280px; min-width: 0"><span style="width: 28px; height: 28px; border-radius: 50%; border: 1px solid %%LINE2%%; display: flex; align-items: center; justify-content: center; flex: none">%%I:x:14:INK2%%</span>'
    f'<div><span style="font-size: 15px; font-weight: 500">{t}</span><p style="%%P%%; margin-top: 4px">{d}</p></div></div>' for t, d in never)

html = f'''<div style="background: %%BG%%; color: %%INK%%; font-family: %%SANS%%; -webkit-font-smoothing: antialiased">
%%SHELL:0:3%%
<main style="%%WRAP%%; padding-top: 24px; padding-bottom: 80px">
<div style="display: flex; gap: 8px; flex-wrap: wrap">{chip_html}</div>
<section style="margin-top: 40px; display: flex; flex-wrap: wrap; gap: 24px 40px; align-items: flex-end; justify-content: space-between">
<div class="rise" style="flex: 999 1 560px; min-width: 0; display: flex; flex-direction: column; gap: 16px"><span style="%%EYEBROW%%">Traits · Stress vs skin</span><h1 style="%%H%%; font-size: 52px; line-height: 1.05; letter-spacing: -0.025em">Stress vs skin: what your DNA can — and can't — say.</h1></div>
<p class="rise" style="%%P%%; flex: 1 1 360px; font-size: 15px; animation-delay: 80ms">People link the two for good reason: stress can slow how fast your skin barrier repairs. But that link runs through hormones and sleep, not through these markers. Here is each side, honestly.</p>
</section>
<section style="margin-top: 40px; display: flex; flex-wrap: wrap; align-items: stretch">
<div style="flex: 1 1 440px; min-width: 0; display: flex; flex-direction: column">
{col_head("activity", "Stress response", "2 markers · early or disputed evidence")}
<div style="display: flex; flex-direction: column; gap: 16px; flex: 1">
{stress[0]}
{stress[1]}
</div>
</div>
<div aria-hidden="true" style="flex: 0 0 64px; display: flex; flex-direction: column; align-items: center; padding: 72px 0 0">
<span style="flex: 1; width: 1px; background: %%LINE%%"></span>
<span style="width: 48px; height: 48px; border-radius: 50%; border: 1px solid %%LINE%%; background: %%BG%%; display: flex; align-items: center; justify-content: center; font-family: %%SERIF%%; font-style: italic; font-weight: 300; font-size: 22px; color: %%INK2%%; margin: 8px 0">vs</span>
<span style="flex: 1; width: 1px; background: %%LINE%%"></span>
</div>
<div style="flex: 1 1 440px; min-width: 0; display: flex; flex-direction: column">
{col_head("sun", "Skin &amp; sun", "2 markers · strong evidence")}
<div style="display: flex; flex-direction: column; gap: 16px; flex: 1">
{skin[0]}
{skin[1]}
</div>
</div>
</section>
<section style="margin-top: 48px; %%CARD%%; padding: 32px">
<div style="display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; flex-wrap: wrap">
<div style="display: flex; flex-direction: column; gap: 12px; max-width: 640px"><span style="%%EYEBROW%%">Where stress and skin actually meet</span><h2 style="%%H%%; font-size: 32px; line-height: 1.15">The connection is real — it just isn't in these four letters.</h2></div>
<a href="https://pubmed.ncbi.nlm.nih.gov/11176661/" target="_blank" rel="noopener" class="nudge" style="%%LINK%%">Garg et al. · Arch Dermatol · 2001%%I:arrowur:13:ACCINK%%</a>
</div>
<div style="margin-top: 32px; display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-start">
{"".join(flow_html)}
</div>
<div style="margin-top: 28px; padding-top: 20px; border-top: 1px solid %%LINE%%; display: grid; grid-template-columns: 52px minmax(0, 1fr); gap: 8px; font-size: 14px; line-height: 1.55">
<span style="font-family: %%MONO%%; font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; color: %%MUTED%%; padding-top: 3px">Found</span>
<span>In 27 students, skin-barrier recovery slowed during exam weeks — most for those whose stress rose most. Nothing in that finding depends on genotype, which is why it's the part worth acting on.</span>
</div>
</section>
<section style="margin-top: 48px">
<span style="%%EYEBROW%%">What this view will never tell you</span>
<div style="margin-top: 20px; display: flex; flex-wrap: wrap; gap: 24px 40px">{never_html}</div>
</section>
<div style="margin-top: 48px; padding-top: 20px; border-top: 1px solid %%LINE%%; display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; font-size: 13px; line-height: 1.5; color: %%MUTED%%">
<span style="display: inline-flex; align-items: center; gap: 8px">%%I:shield:14:ACC%%Read on this device. Close the tab or press Clear genome and it's gone.</span>
<span>Association, not destiny — this is not a medical diagnosis.</span>
</div>
</main>
</div>
'''
open("tpl_stress.html", "w").write(html)
print(len(html))
