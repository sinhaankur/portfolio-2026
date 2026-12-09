"""Write tpl_plan.html (Your plan) and tpl_build.html (Build type)."""

DNA = ("Shaped by your DNA", True)
ANY = ("Good for anyone", False)

GROUPS = [
    ("Food &amp; drink", "sparkles", [
        (DNA, 3, "Dairy is likely fine for your gut.", "You carry one lactase-persistence copy, which usually keeps lactase working into adulthood.", "MCM6 · rs4988235 · C/T", "Enattah 2002", "https://pubmed.ncbi.nlm.nih.gov/11788828/"),
        (DNA, 2, "If late coffee costs you sleep, keep it to the morning.", "A hint, not a rule: C carriers are often called slow metabolisers, but the first study only saw the effect in smokers.", "CYP1A2 · rs762551 · A/C", "Sachse 1999", "https://pubmed.ncbi.nlm.nih.gov/10233211/"),
        (DNA, 3, "Test before you take vitamin D.", "A GC variant you carry is tied to lower vitamin D levels in a study of about 34,000 people. Only a blood test shows your actual level.", "GC · rs2282679 · 1 copy", "Wang 2010", "https://pubmed.ncbi.nlm.nih.gov/20541252/"),
        (ANY, 3, "No flush variant — but no gene makes drinking safe.", "You don't carry ALDH2's flush allele. That removes one specific risk; the general ones still apply.", "ALDH2 · rs671 · G/G", "Brooks 2009", "https://pubmed.ncbi.nlm.nih.gov/19320537/"),
    ]),
    ("Movement", "activity", [
        (ANY, 2, "Train for both speed and endurance.", "With one working ACTN3 copy you sit in the middle — a common result. What you train matters far more than this letter.", "ACTN3 · rs1815739 · C/T", "Yang 2003", "https://pubmed.ncbi.nlm.nih.gov/12879365/"),
        (ANY, 3, "Judge a program by how you respond.", "In the HERITAGE study, sedentary adults on the same 20-week program improved by very different amounts — and the differences ran in families.", "No marker · training response", "Bouchard 1999", "https://pubmed.ncbi.nlm.nih.gov/?term=Familial+aggregation+of+VO2max+response+to+exercise+training+HERITAGE"),
    ]),
    ("Sun &amp; sleep", "sun", [
        (DNA, 3, "Be a little more deliberate about sun protection.", "Your IRF4 T allele is linked to more sun-sensitive, freckle-prone skin. The advice is the same for everyone — it just applies a bit more to you.", "IRF4 · rs12203592 · C/T", "Han 2008", "https://pubmed.ncbi.nlm.nih.gov/18483556/"),
        (ANY, 3, "Guard your sleep in stressful weeks.", "Stress slows skin-barrier repair. In one study of students it was worst for those whose stress rose most.", "No marker · physiology", "Garg 2001", "https://pubmed.ncbi.nlm.nih.gov/11176661/"),
    ]),
]


def item(n, it, delay):
    (tag, dna), ev, title, why, gene, src, url = it
    chip = (f'<span style="%%CHIP%%; color: %%ACCINK%%; border-color: %%ACC%%">{tag}</span>' if dna
            else f'<span style="%%CHIP%%">{tag}</span>')
    return f'''<article class="lift rise" style="%%CARD%%; padding: 22px 24px; display: grid; grid-template-columns: 24px minmax(0, 1fr); gap: 14px; animation-delay: {delay}ms">
<input type="checkbox" id="plan-{n}" style="width: 20px; height: 20px; margin: 4px 0 0; accent-color: %%ACC%%; cursor: pointer">
<div style="display: flex; flex-direction: column; gap: 10px; min-width: 0">
<div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap">{chip}%%EV:{ev}%%</div>
<label for="plan-{n}" style="%%H%%; font-size: 22px; line-height: 1.25; cursor: pointer">{title}</label>
<p style="%%P%%">{why}</p>
<div style="padding-top: 10px; border-top: 1px solid %%LINE%%; display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap"><span style="%%MONOS%%">{gene}</span><a href="{url}" target="_blank" rel="noopener" class="nudge" style="%%LINK%%">{src}%%I:arrowur:13:ACCINK%%</a></div>
</div>
</article>'''


n = 0
groups = []
for gname, icon, items in GROUPS:
    cards = []
    for it in items:
        n += 1
        cards.append(item(n, it, (n % 4) * 60))
    groups.append(f'''<section style="margin-top: 48px">
<div style="display: flex; align-items: center; gap: 12px"><span style="width: 40px; height: 40px; border-radius: 50%; border: 1px solid %%LINE%%; display: flex; align-items: center; justify-content: center; flex: none">%%I:{icon}:18:INK%%</span><h2 style="%%H%%; font-size: 28px; line-height: 1.15">{gname}</h2><span style="%%EYEBROW%%; margin-left: 4px">{len(items)} actions</span></div>
<div style="margin-top: 20px; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(480px, 100%), 1fr)); gap: 16px">
{chr(10).join(cards)}
</div>
</section>''')

plan = f'''<div style="background: %%BG%%; color: %%INK%%; font-family: %%SANS%%; -webkit-font-smoothing: antialiased">
%%SHELL:0:1%%
<main style="%%WRAP%%; padding-top: 48px; padding-bottom: 80px">
<section style="display: flex; flex-wrap: wrap; gap: 24px 40px; align-items: flex-end">
<div class="rise" style="flex: 999 1 560px; min-width: 0; display: flex; flex-direction: column; gap: 16px"><span style="%%EYEBROW%%">Your plan</span><h1 style="%%H%%; font-size: 48px; line-height: 1.08; letter-spacing: -0.025em">Eight small things — and which ones your DNA actually changes.</h1></div>
<p class="rise" style="%%P%%; flex: 1 1 360px; font-size: 15px; animation-delay: 80ms">Most good advice is the same for everyone. This plan marks the few places your results nudge it, and says so plainly when they don't.</p>
</section>
<section style="margin-top: 32px; display: flex; flex-wrap: wrap; gap: 16px; align-items: stretch">
<div style="flex: 999 1 560px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1px; background: %%LINE%%; border: 1px solid %%LINE%%; border-radius: 20px; overflow: hidden">
<div class="rise" style="background: %%BG%%; padding: 20px 24px; display: flex; flex-direction: column; gap: 6px"><span style="%%H%%; font-size: 36px; line-height: 1">8</span><span style="%%EYEBROW%%">actions</span></div>
<div class="rise" style="background: %%BG%%; padding: 20px 24px; display: flex; flex-direction: column; gap: 6px; animation-delay: 80ms"><span style="%%H%%; font-size: 36px; line-height: 1; color: %%ACCINK%%">4</span><span style="%%EYEBROW%%">shaped by your DNA</span></div>
<div class="rise" style="background: %%BG%%; padding: 20px 24px; display: flex; flex-direction: column; gap: 6px; animation-delay: 160ms"><span style="%%H%%; font-size: 36px; line-height: 1">4</span><span style="%%EYEBROW%%">good for anyone</span></div>
</div>
<div style="flex: 1 1 320px; display: flex; flex-direction: column; justify-content: center; gap: 10px">
<button class="chip" aria-pressed="false" style="height: 44px; padding: 0 16px; border-radius: 999px; border: 1px solid %%LINE%%; background: transparent; color: %%INK%%; font-family: %%SANS%%; font-size: 13px; cursor: pointer; display: inline-flex; align-items: center; gap: 10px; align-self: flex-start"><span style="width: 28px; height: 16px; border-radius: 999px; background: %%FILL2%%; border: 1px solid %%LINE2%%; box-sizing: border-box; position: relative"><span style="position: absolute; left: 2px; top: 2px; width: 10px; height: 10px; border-radius: 50%; background: %%INK2%%"></span></span>Only what my DNA changes</button>
<button class="ghost" style="%%GHOST%%; align-self: flex-start">%%I:file:15:INK2%%Save as PDF · made on this device</button>
</div>
</section>
{chr(10).join(groups)}
<div style="margin-top: 48px; %%CARD%%; padding: 20px 24px; display: flex; align-items: center; gap: 12px; flex-wrap: wrap">
%%I:info:16:INK2%%<span style="font-size: 14px; line-height: 1.5; color: %%INK2%%; flex: 1; min-width: 240px">Not medical advice. If you're planning a big change — diet, supplements, training load — talk it through with a professional, and bring this page if it helps.</span>
<span style="%%EYEBROW%%">Association, not destiny</span>
</div>
</main>
</div>
'''
open("tpl_plan.html", "w").write(plan)

# ---------- Build type ----------
segs = [("RR", "Two working copies", "Less often XX among elite sprinters", False),
        ("RX", "One of each", "You · the middle", True),
        ("XX", "No α-actinin-3", "About 18% of Europeans", False)]
seg_html = []
for g, a, b, me in segs:
    seg_html.append(
        f'<div style="position: relative; flex: 1; min-width: 0; padding: 18px 16px; border-radius: 14px; border: 1px solid {"%%INK%%" if me else "%%LINE%%"}; background: {"%%BG%%" if me else "transparent"}; display: flex; flex-direction: column; gap: 6px">'
        + (f'<span class="pop" style="position: absolute; top: -11px; left: 14px; display: inline-flex; align-items: center; height: 22px; padding: 0 9px; border-radius: 999px; background: %%INK%%; color: %%BG%%; font-family: %%MONO%%; font-size: 9px; letter-spacing: 0.16em; text-transform: uppercase; animation-delay: 600ms">You</span>' if me else "")
        + f'<span style="font-family: %%MONO%%; font-size: 18px; color: {"%%INK%%" if me else "%%INK2%%"}">{g}</span>'
        f'<span style="font-size: 14px; font-weight: 500; color: {"%%INK%%" if me else "%%INK2%%"}">{a}</span>'
        f'<span style="font-size: 12px; line-height: 1.4; color: %%MUTED%%">{b}</span></div>')

factors = [("Training", "What you do, how often, and how hard."), ("Recovery", "Sleep and rest between sessions."),
           ("Consistency", "Months of it, not weeks."), ("Starting point", "Where you begin shapes how fast you change.")]
fac_html = "".join(
    f'<div class="lift rise" style="%%CARD%%; padding: 20px; display: flex; flex-direction: column; gap: 8px; animation-delay: {i*70}ms"><span style="font-family: %%MONO%%; font-size: 11px; letter-spacing: 0.16em; color: %%MUTED%%">0{i+1}</span><span style="font-size: 16px; font-weight: 500">{t}</span><span style="font-size: 13px; line-height: 1.5; color: %%INK2%%">{d}</span></div>'
    for i, (t, d) in enumerate(factors))

cant = [("Which sport suits you", "Even in the study that found the link, some elite sprinters were XX."),
        ("Your ceiling", "No single marker caps what training can do."),
        ("Your injury risk", "That depends on load, history and many other factors.")]
cant_html = "".join(
    f'<div style="display: flex; gap: 12px; align-items: flex-start; flex: 1 1 280px; min-width: 0"><span style="width: 28px; height: 28px; border-radius: 50%; border: 1px solid %%LINE2%%; display: flex; align-items: center; justify-content: center; flex: none">%%I:x:14:INK2%%</span><div><span style="font-size: 15px; font-weight: 500">{t}</span><p style="%%P%%; margin-top: 4px">{d}</p></div></div>'
    for t, d in cant)

build = f'''<div style="background: %%BG%%; color: %%INK%%; font-family: %%SANS%%; -webkit-font-smoothing: antialiased">
%%SHELL:0:2%%
<main style="%%WRAP%%; padding-top: 48px; padding-bottom: 80px">
<section style="display: flex; flex-wrap: wrap; gap: 24px 48px; align-items: flex-end">
<div class="rise" style="flex: 0 1 auto; display: flex; flex-direction: column; gap: 8px"><span style="%%EYEBROW%%">Build type</span><h1 style="%%H%%; font-size: 120px; line-height: 0.95; letter-spacing: -0.04em">Mixed.</h1></div>
<p class="rise" style="%%P%%; flex: 1 1 420px; font-size: 16px; max-width: 560px; animation-delay: 80ms">One working and one non-working copy of ACTN3 puts you in the middle — RX, which is the most common genotype in European samples. It nudges muscle make-up a little; it doesn't decide what kind of athlete you are.</p>
</section>
<section style="margin-top: 40px; %%CARD%%; padding: 28px">
<div style="display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap"><span style="%%EYEBROW%%; color: %%INK%%">ACTN3 · rs1815739 · your genotype C/T</span>%%EV:2%%</div>
<div style="margin-top: 28px; display: flex; justify-content: space-between; %%EYEBROW%%"><span>%%I:arrowl:12:MUTED%% More power-leaning</span><span>More endurance-leaning %%I:arrowr:12:MUTED%%</span></div>
<div style="margin-top: 20px; display: flex; gap: 12px; flex-wrap: wrap">{"".join(seg_html)}</div>
<div style="margin-top: 24px; padding-top: 20px; border-top: 1px solid %%LINE%%; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(360px, 100%), 1fr)); gap: 20px">
<div style="display: flex; flex-direction: column; gap: 4px"><a href="https://pubmed.ncbi.nlm.nih.gov/12879365/" target="_blank" rel="noopener" class="nudge" style="%%LINK%%">Yang et al. · Am J Hum Genet · 2003%%I:arrowur:13:ACCINK%%</a><p style="%%P%%; font-size: 13px">Elite sprinters were XX far less often than controls — 6% against 18% — and no female elite sprinter was XX.</p></div>
<div style="display: flex; flex-direction: column; gap: 4px"><span style="%%EYEBROW%%; padding-top: 2px">Same paper · population note</span><p style="%%P%%; font-size: 13px">XX ranges from about 25% in Asian samples to under 1% in one African Bantu sample. Your middle genotype is common almost everywhere.</p></div>
</div>
</section>
<section style="margin-top: 48px">
<div style="display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; flex-wrap: wrap">
<div style="display: flex; flex-direction: column; gap: 12px; max-width: 640px"><span style="%%EYEBROW%%">What actually decides it</span><h2 style="%%H%%; font-size: 32px; line-height: 1.15">Your training does the heavy lifting.</h2></div>
<a href="https://pubmed.ncbi.nlm.nih.gov/?term=Familial+aggregation+of+VO2max+response+to+exercise+training+HERITAGE" target="_blank" rel="noopener" class="nudge" style="%%LINK%%">Bouchard et al. · J Appl Physiol · 1999%%I:arrowur:13:ACCINK%%</a>
</div>
<div style="margin-top: 24px; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr)); gap: 16px">{fac_html}</div>
<div style="margin-top: 20px; display: grid; grid-template-columns: 52px minmax(0, 1fr); gap: 8px; font-size: 14px; line-height: 1.55"><span style="font-family: %%MONO%%; font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; color: %%MUTED%%; padding-top: 3px">Found</span><span>In the HERITAGE study, sedentary adults on the same 20-week program improved by very different amounts — and those differences clustered in families. How you respond is partly inherited, but not through this one letter.</span></div>
</section>
<section style="margin-top: 48px">
<span style="%%EYEBROW%%">What a build type can't tell you</span>
<div style="margin-top: 20px; display: flex; flex-wrap: wrap; gap: 24px 40px">{cant_html}</div>
</section>
<div style="margin-top: 48px; padding-top: 20px; border-top: 1px solid %%LINE%%; display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; font-size: 13px; line-height: 1.5; color: %%MUTED%%">
<span style="display: inline-flex; align-items: center; gap: 8px">%%I:shield:14:ACC%%Read on this device. Close the tab or press Clear genome and it's gone.</span>
<span>Association, not destiny — this is not a fitness assessment.</span>
</div>
</main>
</div>
'''
open("tpl_build.html", "w").write(build)
print(len(plan), len(build))
