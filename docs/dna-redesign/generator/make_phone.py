"""Write tpl_phone_landing.html, tpl_phone_results.html, tpl_phone_sheet.html (390x844)."""

ROOT = "width: 390px; height: 844px; box-sizing: border-box; overflow: hidden; background: %%BG%%; color: %%INK%%; font-family: %%SANS%%; -webkit-font-smoothing: antialiased"
SHIELD = ('<svg width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex: none; color: %%ACC%%">'
          '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"></path><path class="draw" d="m9 12 2 2 4-4"></path></svg>')
MENU = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true" style="flex: none; color: %%INK%%"><path d="M4 7h16"></path><path d="M4 12h16"></path><path d="M4 17h16"></path></svg>'

landing = f'''<div style="{ROOT}; display: flex; flex-direction: column">
<header style="padding: 16px 16px 8px 20px; display: flex; justify-content: space-between; align-items: center">
<a href="#" style="display: inline-flex; align-items: center; gap: 8px; height: 44px; font-family: %%MONO%%; font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: %%INK2%%">%%I:arrowl:14:INK2%%Work</a>
<button class="ghost" aria-label="Share this tool" style="width: 44px; height: 44px; border-radius: 50%; border: 1px solid %%LINE%%; background: transparent; display: flex; align-items: center; justify-content: center; cursor: pointer">%%I:share:16:INK2%%</button>
</header>
<section style="padding: 16px 20px 0; display: flex; flex-direction: column; align-items: center; text-align: center">
<div class="rise" style="%%EYEBROW%%; display: flex; align-items: center; gap: 8px">%%I:dna:13:ACC%%An exploration, not a test</div>
<h1 class="rise" style="%%H%%; margin-top: 18px; font-size: 52px; line-height: 0.95; letter-spacing: -0.035em; animation-delay: 60ms">Read your DNA</h1>
<p class="rise" style="margin: 16px 0 0; font-size: 15px; line-height: 1.55; color: %%INK2%%; text-wrap: pretty; animation-delay: 120ms">I was curious what my own raw DNA file actually said — so I built a reader that never lets it leave your browser.</p>
</section>
<section class="rise" style="margin: 24px 16px 0; border: 1px solid %%LINE%%; border-radius: 22px; background: %%RAISED%%; padding: 20px; display: flex; flex-direction: column; gap: 14px; animation-delay: 180ms">
<div style="display: flex; align-items: flex-start; gap: 10px">{SHIELD.format(s=18)}<span style="font-size: 14px; font-weight: 500; line-height: 1.4">100% private — no server, no account, no storage</span></div>
<button class="cta" style="height: 52px; width: 100%; border: 0; border-radius: 12px; background: %%ACC%%; color: %%ONACC%%; font-family: %%SANS%%; font-size: 16px; font-weight: 500; display: flex; align-items: center; justify-content: center; gap: 10px; cursor: pointer">%%I:upload:18:ONACC%%Choose your DNA file</button>
<p style="margin: 0; text-align: center; font-family: %%MONO%%; font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; color: %%MUTED%%; line-height: 1.6">.txt or .csv · MyHeritage · 23andMe · AncestryDNA</p>
<ul style="list-style: none; margin: 0; padding: 12px 0 0; border-top: 1px solid %%LINE%%; display: flex; flex-direction: column; gap: 8px">
<li style="display: flex; align-items: center; gap: 10px; font-size: 13px; color: %%INK2%%">%%I:check:14:ACC%%No server — this page is static</li>
<li style="display: flex; align-items: center; gap: 10px; font-size: 13px; color: %%INK2%%">%%I:check:14:ACC%%No account — nothing to sign up for</li>
<li style="display: flex; align-items: center; gap: 10px; font-size: 13px; color: %%INK2%%">%%I:check:14:ACC%%No storage — gone when you close the tab</li>
</ul>
</section>
<div style="display: flex; justify-content: center; margin-top: 8px"><a href="#" class="nudge-r" style="%%LINK%%; height: 44px">No file yet? Where to get it%%I:arrowr:13:ACCINK%%</a></div>
<div style="margin-top: auto; padding-bottom: 12px">%%DRIFT:420:1%%</div>
</div>
'''

def card(eb, ev, h, p, gene, gt, src):
    return f'''<article class="rise" style="%%CARD%%; padding: 18px; display: flex; flex-direction: column; gap: 10px">
<div style="display: flex; justify-content: space-between; align-items: center; gap: 8px"><span style="%%EYEBROW%%; font-size: 10px">{eb}</span>%%EV:{ev}%%</div>
<h3 style="%%H%%; font-size: 21px; line-height: 1.2">{h}</h3>
<p style="%%P%%; font-size: 13px">{p}</p>
<div style="padding-top: 10px; border-top: 1px solid %%LINE%%; display: flex; justify-content: space-between; align-items: center; gap: 8px"><span style="%%MONOS%%; font-size: 10px">{gene} · <strong style="font-weight: 500; color: %%INK%%">{gt}</strong></span><button class="ghost" aria-label="Open {h}" style="width: 44px; height: 44px; border-radius: 50%; border: 1px solid %%LINE%%; background: transparent; display: flex; align-items: center; justify-content: center; cursor: pointer">%%I:arrowr:15:INK2%%</button></div>
</article>'''

tabs = ["At a glance", "Your plan", "Build type", "Traits", "You vs. average"]
tab_html = "".join(
    f'<button class="tab uline{" on" if i == 0 else ""}" style="flex: none; height: 44px; padding: 0; border: 0; background: none; font-family: %%SANS%%; font-size: 14px; font-weight: {"500" if i == 0 else "400"}; color: {"%%INK%%" if i == 0 else "%%INK2%%"}; white-space: nowrap; cursor: pointer">{t}</button>'
    for i, t in enumerate(tabs))

results = f'''<div style="{ROOT}; display: flex; flex-direction: column">
<header style="padding: 12px 12px 12px 20px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid %%LINE%%">
<span style="display: flex; align-items: center; gap: 8px">%%I:dna:18:INK%%<span style="font-family: %%SERIF%%; font-weight: 300; font-size: 18px">Read your DNA</span></span>
<span style="display: flex; align-items: center; gap: 4px"><span style="display: inline-flex; align-items: center; gap: 6px; height: 28px; padding: 0 10px; border-radius: 999px; background: %%ACCSOFT%%; font-family: %%MONO%%; font-size: 9px; letter-spacing: 0.14em; text-transform: uppercase; color: %%INK%%">{SHIELD.format(s=12)}On-device</span><button aria-label="Menu: Clear genome, Clear cache" style="width: 44px; height: 44px; border: 0; background: transparent; display: flex; align-items: center; justify-content: center; cursor: pointer">{MENU}</button></span>
</header>
<div style="padding: 16px 16px 0">
<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); padding: 4px; border-radius: 14px; background: %%FILL%%; border: 1px solid %%LINE%%">
<button aria-current="page" style="height: 40px; border-radius: 10px; border: 1px solid %%LINE%%; background: %%BG%%; color: %%INK%%; font-family: %%SERIF%%; font-weight: 300; font-size: 16px; cursor: pointer">Your analysis</button>
<button class="tab" style="height: 40px; border-radius: 10px; border: 0; background: transparent; color: %%INK2%%; font-family: %%SERIF%%; font-weight: 300; font-size: 16px; cursor: pointer">Learn &amp; sources</button>
</div>
</div>
<nav aria-label="Views" style="margin: 12px 0 0 16px; display: flex; gap: 22px; overflow: hidden; border-bottom: 1px solid %%LINE%%; -webkit-mask-image: linear-gradient(90deg, #000 80%, transparent); mask-image: linear-gradient(90deg, #000 80%, transparent)">{tab_html}</nav>
<section style="padding: 22px 16px 0; display: flex; flex-direction: column; gap: 10px">
<span class="rise" style="%%EYEBROW%%; font-size: 10px">At a glance · 39 of 41 found</span>
<h1 class="rise" style="%%H%%; font-size: 32px; line-height: 1.08; letter-spacing: -0.02em; animation-delay: 60ms">A few things your DNA hints at.</h1>
</section>
<div style="padding: 18px 16px 0; display: flex; flex-direction: column; gap: 12px">
{card("Diet · Lactose", 3, "Likely to digest milk into adulthood", "One copy of the lactase-persistence variant usually keeps lactase working after childhood.", "MCM6 · rs4988235", "C/T", "Enattah 2002")}
{card("Diet · Caffeine", 2, "Possibly a slower caffeine clearer", "Often called slow metabolisers — but the first study only saw the effect in smokers.", "CYP1A2 · rs762551", "A/C", "Sachse 1999")}
</div>
</div>
'''

sheet = f'''<div style="{ROOT}; position: relative">
<div aria-hidden="true" style="padding: 20px; display: flex; flex-direction: column; gap: 14px; opacity: 0.5">
<span style="font-family: %%SERIF%%; font-weight: 300; font-size: 18px">Read your DNA</span>
<span style="height: 40px; border-radius: 12px; background: %%FILL%%"></span>
<span style="height: 30px; width: 70%; border-radius: 8px; background: %%FILL%%"></span>
<span style="height: 160px; border-radius: 18px; background: %%FILL%%"></span>
</div>
<div aria-hidden="true" style="position: absolute; inset: 0; background: rgba(10,10,10,0.38)"></div>
<section class="rise" role="dialog" aria-label="Caffeine trait details" style="position: absolute; left: 0; right: 0; bottom: 0; height: 724px; box-sizing: border-box; background: %%BG%%; border-radius: 24px 24px 0 0; border-top: 1px solid %%LINE%%; padding: 10px 20px 20px; display: flex; flex-direction: column; gap: 14px">
<span aria-hidden="true" style="align-self: center; width: 36px; height: 4px; border-radius: 2px; background: %%LINE2%%"></span>
<div style="display: flex; justify-content: space-between; align-items: center"><span style="%%EYEBROW%%; font-size: 10px">Diet · Caffeine</span><button class="ghost" aria-label="Close" style="width: 44px; height: 44px; border-radius: 50%; border: 1px solid %%LINE%%; background: transparent; display: flex; align-items: center; justify-content: center; cursor: pointer">%%I:x:16:INK2%%</button></div>
<h2 style="%%H%%; font-size: 30px; line-height: 1.12; letter-spacing: -0.015em">Possibly a slower caffeine clearer.</h2>
<span style="display: inline-flex; align-self: flex-start; align-items: center; height: 30px; padding: 0 12px; border: 1px solid %%LINE%%; border-radius: 999px">%%EV:2%%</span>
<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-top: 6px">
<div style="border: 1px solid %%LINE%%; border-radius: 12px; padding: 10px; display: flex; flex-direction: column; gap: 4px"><span style="font-family: %%MONO%%; font-size: 14px; color: %%INK2%%">A/A</span><span style="font-size: 11px; color: %%MUTED%%">Often called fast</span></div>
<div style="position: relative; border: 1px solid %%INK%%; border-radius: 12px; padding: 10px; display: flex; flex-direction: column; gap: 4px"><span style="position: absolute; top: -9px; left: 8px; height: 18px; padding: 0 7px; border-radius: 999px; background: %%INK%%; color: %%BG%%; font-family: %%MONO%%; font-size: 8px; letter-spacing: 0.16em; text-transform: uppercase; display: inline-flex; align-items: center">You</span><span style="font-family: %%MONO%%; font-size: 14px">A/C</span><span style="font-size: 11px; color: %%INK2%%">In between</span></div>
<div style="border: 1px solid %%LINE%%; border-radius: 12px; padding: 10px; display: flex; flex-direction: column; gap: 4px"><span style="font-family: %%MONO%%; font-size: 14px; color: %%INK2%%">C/C</span><span style="font-size: 11px; color: %%MUTED%%">Often called slow</span></div>
</div>
<p style="%%P%%">C carriers near CYP1A2 are often called slow metabolisers. But in the study that first tested it, the difference only showed up in smokers.</p>
<div style="padding-top: 14px; border-top: 1px solid %%LINE%%; display: flex; flex-direction: column; gap: 12px">
<span style="%%EYEBROW%%; font-size: 10px">What the research found</span>
<div style="display: flex; flex-direction: column; gap: 3px"><a href="https://pubmed.ncbi.nlm.nih.gov/10233211/" target="_blank" rel="noopener" style="%%LINK%%">Sachse et al. · 1999%%I:arrowur:13:ACCINK%%</a><p style="%%P%%; font-size: 13px">Non-smokers: no difference by genotype. Smokers: A/A showed higher enzyme activity.</p></div>
<div style="display: flex; flex-direction: column; gap: 3px"><a href="https://pubmed.ncbi.nlm.nih.gov/16522833/" target="_blank" rel="noopener" style="%%LINK%%">Cornelis et al. · JAMA · 2006%%I:arrowur:13:ACCINK%%</a><p style="%%P%%; font-size: 13px">More coffee went with higher heart-attack risk only in carriers of the slower C allele.</p></div>
</div>
<div style="margin-top: auto; padding-top: 12px; border-top: 1px solid %%LINE%%; display: flex; justify-content: space-between; align-items: center; font-family: %%MONO%%; font-size: 9px; letter-spacing: 0.12em; text-transform: uppercase; color: %%MUTED%%"><span>CYP1A2 · rs762551</span><span style="display: inline-flex; align-items: center; gap: 6px; color: %%INK2%%">%%I:info:12:INK2%%Association, not verdict</span></div>
</section>
</div>
'''

for name, html in (("tpl_phone_landing.html", landing), ("tpl_phone_results.html", results), ("tpl_phone_sheet.html", sheet)):
    open(f"{name}", "w").write(html)
print("ok")
