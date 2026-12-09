"""Write tpl_sources.html from verified citation data (checked against PubMed, Dec 2026)."""

GROUPS = [
    ("Diet", [
        ("Enattah et al.", "Nature Genetics", "2002", "Identification of a variant associated with adult-type hypolactasia",
         "Linked the C/T−13910 variant to lactase persistence; its frequency in 1,047 samples matched how common the trait is in four populations.",
         "https://pubmed.ncbi.nlm.nih.gov/11788828/", "PubMed"),
        ("Sachse et al.", "Br J Clin Pharmacol", "1999", "Functional significance of a C→A polymorphism in intron 1 of the cytochrome P450 CYP1A2 gene tested with caffeine",
         "In 185 non-smokers genotype made no difference; in 51 smokers, A/A carriers showed higher enzyme activity.",
         "https://pubmed.ncbi.nlm.nih.gov/10233211/", "PubMed"),
        ("Wang et al.", "The Lancet", "2010", "Common genetic determinants of vitamin D insufficiency: a genome-wide association study",
         "In about 34,000 people of European descent, a GC variant (rs2282679) was the strongest of three loci tied to vitamin D levels.",
         "https://pubmed.ncbi.nlm.nih.gov/20541252/", "PubMed"),
        ("Cornelis et al.", "JAMA", "2006", "Coffee, CYP1A2 genotype, and risk of myocardial infarction",
         "More coffee went with higher heart-attack risk only in carriers of the slower C allele.",
         "https://pubmed.ncbi.nlm.nih.gov/16522833/", "PubMed"),
    ]),
    ("Traits", [
        ("Kim et al.", "Science", "2003", "Positional cloning of the human quantitative trait locus underlying taste sensitivity to phenylthiocarbamide",
         "Three common TAS2R38 variants, forming five haplotypes, explained who can and can't taste PTC.",
         "https://pubmed.ncbi.nlm.nih.gov/12595690/", "PubMed"),
        ("Yoshiura et al.", "Nature Genetics", "2006", "A SNP in the ABCC11 gene is the determinant of human earwax type",
         "One letter decides wet or dry earwax: A/A is dry, any G is wet.",
         "https://pubmed.ncbi.nlm.nih.gov/16444273/", "PubMed"),
        ("Sturm et al.", "Am J Hum Genet", "2008", "A single SNP in an evolutionary conserved region within intron 86 of the HERC2 gene determines human blue-brown eye color",
         "Of 92 SNPs tested in up to 3,000 Europeans, rs12913832 predicted blue versus brown best.",
         "https://pubmed.ncbi.nlm.nih.gov/18252222/", "PubMed"),
        ("Eiberg et al.", "Human Genetics", "2008", "Blue eye color in humans may be caused by a perfectly associated founder mutation in a regulatory element located within the HERC2 gene inhibiting OCA2 expression",
         "Blue-eyed people in Denmark, Turkey and Jordan shared one haplotype here, pointing to a single founder.",
         "https://pubmed.ncbi.nlm.nih.gov/18172690/", "PubMed"),
    ]),
    ("Origins", [
        ("Itan et al.", "PLoS Comput Biol", "2009", "The origins of lactase persistence in Europe",
         "Simulations place the first selection for lactase persistence among dairy farmers about 7,500 years ago, between the central Balkans and central Europe.",
         "https://pubmed.ncbi.nlm.nih.gov/19714206/", "PubMed"),
        ("Kamberov et al.", "Cell", "2013", "Modeling recent human evolution in mice by expression of a selected EDAR variant",
         "EDAR 370A likely arose in central China about 30,000 years ago; mice carrying it grew thicker hair and more sweat glands.",
         "https://doi.org/10.1016/j.cell.2013.01.016", "DOI"),
        ("Nielsen et al.", "Nature", "2017", "Tracing the peopling of the world through genomics",
         "A review of how modern and ancient genomes trace humans out of Africa and across the world.",
         "https://pubmed.ncbi.nlm.nih.gov/28102248/", "PubMed"),
    ]),
    ("The helix", [
        ("Watson &amp; Crick", "Nature", "1953", "Molecular structure of nucleic acids: a structure for deoxyribose nucleic acid",
         "Proposed the double helix: two strands running opposite ways, held together by A–T and G–C pairs.",
         "https://doi.org/10.1038/171737a0", "DOI"),
        ("Franklin &amp; Gosling", "Nature", "1953", "Molecular configuration in sodium thymonucleate",
         "X-ray diffraction of DNA fibres — the data that made a helical model checkable.",
         "https://doi.org/10.1038/171740a0", "DOI"),
    ]),
    ("Fitness &amp; wellness", [
        ("Yang et al.", "Am J Hum Genet", "2003", "ACTN3 genotype is associated with human elite athletic performance",
         "Elite Australian sprint and power athletes carried the working 577R version more often than controls.",
         "https://pubmed.ncbi.nlm.nih.gov/12879365/", "PubMed"),
        ("Bouchard et al.", "J Appl Physiol", "1999", "Familial aggregation of VO2max response to exercise training: results from the HERITAGE Family Study",
         "Sedentary adults on the same 20-week program improved by very different amounts, and the differences clustered in families.",
         "https://pubmed.ncbi.nlm.nih.gov/?term=Familial+aggregation+of+VO2max+response+to+exercise+training+HERITAGE", "PubMed"),
        ("Brooks et al.", "PLoS Medicine", "2009", "The alcohol flushing response: an unrecognized risk factor for esophageal cancer from alcohol consumption",
         "The ALDH2 flush variant, carried by roughly 540 million people, raises oesophageal-cancer risk from drinking.",
         "https://pubmed.ncbi.nlm.nih.gov/19320537/", "PubMed"),
    ]),
    ("Stress &amp; skin", [
        ("Chen et al.", "Am J Hum Genet", "2004", "Functional analysis of genetic variation in catechol-O-methyltransferase (COMT): effects on mRNA, protein, and enzyme activity in postmortem human brain",
         "In 108 brains, Val158Met changed COMT protein levels and activity — not how much of the gene was read.",
         "https://pubmed.ncbi.nlm.nih.gov/15457404/", "PubMed"),
        ("Lee &amp; Prescott", "Psychiatric Genetics", "2014", "Association of the catechol-O-methyltransferase (COMT) Val158Met polymorphism and anxiety-related traits: a meta-analysis",
         "Across 27 studies and nearly 16,000 people, no overall link between Val158Met and anxiety traits.",
         "https://pubmed.ncbi.nlm.nih.gov/24300663/", "PubMed"),
        ("Bakermans-Kranenburg &amp; van IJzendoorn", "Psychiatric Genetics", "2014", "A sociability gene? Meta-analysis of oxytocin receptor genotype effects in humans",
         "Found no significant link between OXTR rs53576 and social behaviour.",
         "https://pubmed.ncbi.nlm.nih.gov/?term=A+sociability+gene+meta-analysis+oxytocin+receptor+genotype", "PubMed"),
        ("Li et al.", "PLoS One", "2015", "Association of oxytocin receptor gene (OXTR) rs53576 polymorphism with sociality: a meta-analysis",
         "Re-pooled with newer studies: a small effect on general sociality, none on close relationships — so the question stays open.",
         "https://doi.org/10.1371/journal.pone.0131820", "DOI"),
        ("Valverde et al.", "Nature Genetics", "1995", "Variants of the melanocyte-stimulating hormone receptor gene are associated with red hair and fair skin in humans",
         "MC1R variants appeared in over 80% of people with red hair or fair skin that tans poorly, and under 4% of good tanners.",
         "https://pubmed.ncbi.nlm.nih.gov/7581459/", "PubMed"),
        ("Han et al.", "PLoS Genetics", "2008", "A genome-wide association study identifies novel alleles associated with hair color and skin pigmentation",
         "In over 10,000 people of European ancestry, IRF4 rs12203592 was tied to hair, skin and eye colour and to tanning response.",
         "https://pubmed.ncbi.nlm.nih.gov/18483556/", "PubMed"),
        ("Garg et al.", "Arch Dermatol", "2001", "Psychological stress perturbs epidermal permeability barrier homeostasis",
         "In 27 students, skin-barrier recovery slowed during exams — most for those whose stress rose most.",
         "https://pubmed.ncbi.nlm.nih.gov/11176661/", "PubMed"),
    ]),
    ("Reading &amp; using DNA", [
        ("Sender, Fuchs &amp; Milo", "PLoS Biology", "2016", "Revised estimates for the number of human and bacteria cells in the body",
         "About 30 trillion human cells in a reference adult, most of them red blood cells — which carry no nucleus.",
         "https://doi.org/10.1371/journal.pbio.1002533", "DOI"),
        ("DNA Genotek", "Company note", "—", "8 facts most people don't know about DNA from saliva",
         "From the maker of saliva kits: up to 74% of the DNA in saliva comes from white blood cells, not cheek cells.",
         "https://blog.dnagenotek.com/8-facts-most-people-dont-know-about-dna-from-saliva", "Web"),
        ("Illumina", "Workflow document", "—", "Infinium whole-genome genotyping workflow",
         "Overnight amplification, enzymatic fragmentation, overnight hybridisation to 50-letter bead probes, then single-base extension, staining and imaging.",
         "https://assets.illumina.com/content/dam/illumina-marketing/documents/products/workflows/workflow_infinium.pdf", "PDF"),
        ("JoVE", "J Vis Exp", "2013", "Infinium assay for large-scale SNP genotyping applications",
         "A filmed, step-by-step lab protocol; a good scan shows bright, distinct red and green signals.",
         "https://doi.org/10.3791/50683", "DOI"),
        ("Weedon et al.", "BMJ", "2021", "Use of SNP chips to detect rare pathogenic variants: retrospective, population based diagnostic evaluation",
         "Chips were over 99% accurate for common variants, but only 16% of very rare heterozygous calls were confirmed by sequencing.",
         "https://doi.org/10.1136/bmj.n214", "DOI"),
        ("Tandy-Connor et al.", "Genetics in Medicine", "2018", "False-positive results released by direct-to-consumer genetic tests highlight the importance of clinical confirmation testing for appropriate patient care",
         "In 49 patients' samples, 40% of variants reported in consumer raw data were false positives on clinical testing.",
         "https://doi.org/10.1038/gim.2018.38", "DOI"),
        ("US FDA", "Drug safety communication", "2010", "Reduced effectiveness of Plavix (clopidogrel) in patients who are poor metabolizers of the drug",
         "Added a boxed warning in March 2010; an estimated 2–14% of people are CYP2C19 poor metabolizers.",
         "https://www.fda.gov/drugs/postmarket-drug-safety-information-patients-and-providers/fda-drug-safety-communication-reduced-effectiveness-plavix-clopidogrel-patients-who-are-poor", "FDA"),
        ("NIST STRBase", "Reference", "2017", "Core STR loci used in human identity testing",
         "Since 1 January 2017, US CODIS profiles use 20 core STR loci: the original 13 plus 7 more.",
         "https://strbase-archive.nist.gov/coreSTRs.htm", "Web"),
        ("Erlich et al.", "Science", "2018", "Identity inference of genomic data using long-range familial searches",
         "Projected that about 60% of searches for people of European descent would find a third cousin or closer.",
         "https://doi.org/10.1126/science.aau4832", "DOI"),
        ("Bloomberg", "News", "2019", "DNA site that helps cold-case sleuths curbs access for cops",
         "GEDmatch, used in the Golden State Killer case, began requiring users to opt in to police searches.",
         "https://www.bloomberg.com/news/articles/2019-06-10/dna-site-that-helps-cold-case-sleuths-curbs-access-for-police", "News"),
    ]),
]

FILTERS = [("All", 33), ("Diet", 4), ("Traits", 4), ("Origins", 3), ("The helix", 2), ("Fitness &amp; wellness", 3), ("Stress &amp; skin", 7), ("Reading &amp; using DNA", 10)]


def paper(a, j, y, t, f, url, kind, last):
    return f'''<li class="row" style="border-top: 1px solid %%LINE%%;{" border-bottom: 1px solid %%LINE%%;" if last else ""} padding: 16px 0">
<div style="display: flex; justify-content: space-between; align-items: baseline; gap: 12px; flex-wrap: wrap"><span style="font-size: 14px; font-weight: 500">{a} <span style="font-weight: 400; color: %%MUTED%%">· {j} · {y}</span></span><a href="{url}" target="_blank" rel="noopener" class="nudge" style="%%LINK%%">{kind}%%I:arrowur:13:ACCINK%%</a></div>
<p style="margin: 4px 0 0; font-family: %%SERIF%%; font-style: italic; font-weight: 300; font-size: 15px; line-height: 1.45; color: %%INK2%%; text-wrap: pretty">{t}</p>
<p style="margin: 10px 0 0; display: grid; grid-template-columns: 52px minmax(0, 1fr); gap: 8px; font-size: 13px; line-height: 1.55; color: %%INK%%"><span style="font-family: %%MONO%%; font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; color: %%MUTED%%; padding-top: 2px">Found</span><span style="text-wrap: pretty">{f}</span></p>
</li>'''


def group(name, papers):
    rows = "\n".join(paper(*p, last=(i == len(papers) - 1)) for i, p in enumerate(papers))
    return f'''<section style="%%CARD%%; padding: 24px 24px 20px; break-inside: avoid; margin: 0 0 16px">
<div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 8px"><span style="%%EYEBROW%%; color: %%INK%%">{name}</span><span style="%%EYEBROW%%">{len(papers)} {"source" if len(papers) == 1 else "sources"}</span></div>
<ul style="list-style: none; margin: 0; padding: 0">
{rows}
</ul>
</section>'''


chips = "".join(
    f'<button class="chip" aria-pressed="{"true" if i == 0 else "false"}" style="height: 36px; padding: 0 14px; border-radius: 999px; border: 1px solid {"%%INK%%" if i == 0 else "%%LINE%%"}; '
    f'background: {"%%INK%%" if i == 0 else "transparent"}; color: {"%%BG%%" if i == 0 else "%%INK2%%"}; font-family: %%SANS%%; font-size: 13px; cursor: pointer; display: inline-flex; align-items: center; gap: 8px">'
    f'{n}<span style="font-family: %%MONO%%; font-size: 10px; opacity: 0.7">{c}</span></button>'
    for i, (n, c) in enumerate(FILTERS))

study = [
    ("01", "Read a base pair", "A·T and G·C, and why the two strands always match.", None, "Basics"),
    ("02", "Read a genotype", "Why every line in your file has two letters, and what A/G means.", None, "Basics"),
    ("03", "Read an rsID", "Look one up on dbSNP: its chromosome, its gene, its alleles — and which strand they're written on.", ("Try it with rs4988235", "https://www.ncbi.nlm.nih.gov/snp/rs4988235"), "Hands-on"),
    ("04", "Read an allele frequency", "Use gnomAD to see how common your letter is in different populations.", ("Try it with rs762551", "https://gnomad.broadinstitute.org/"), "Hands-on"),
    ("05", "Read a ClinVar entry", "What benign, pathogenic and the review-status stars actually mean.", ("Try it with rs671", "https://www.ncbi.nlm.nih.gov/clinvar/?term=rs671"), "Hands-on"),
    ("06", "Read a GWAS result", "Odds ratios and effect sizes — and why “associated with” never means “causes”.", None, "Deeper"),
    ("07", "Read with healthy doubt", "Small studies, skewed populations, and when a meta-analysis overturns a headline.", None, "Deeper"),
]
study_rows = []
for i, (n, t, d, tr, lvl) in enumerate(study):
    last = i == len(study) - 1
    link = f'<a href="{tr[1]}" target="_blank" rel="noopener" class="nudge-r" style="%%LINK%%; margin-top: 8px">{tr[0]}%%I:arrowr:13:ACCINK%%</a>' if tr else ""
    start = ' <span style="%%CHIP%%; color: %%ACCINK%%; border-color: %%ACC%%; margin-left: 8px; vertical-align: 3px">Start here</span>' if i == 0 else ""
    study_rows.append(
        f'<li class="row" style="border-top: 1px solid %%LINE%%;{" border-bottom: 1px solid %%LINE%%;" if last else ""} padding: 20px 0; display: grid; grid-template-columns: 32px minmax(0, 1fr) auto; gap: 16px; align-items: start">'
        f'<span style="%%MONOS%%; color: %%MUTED%%; padding-top: 6px">{n}</span>'
        f'<div><h3 style="%%H%%; font-size: 22px; line-height: 1.25">{t}{start}</h3><p style="%%P%%; margin-top: 6px">{d}</p>{link}</div>'
        f'<span style="%%CHIP%%">{lvl}</span></li>')

dbs = [
    ("database", "NCBI", "dbSNP", "The address book. Every rsID, where it sits, and which letters people carry there.", "Open dbSNP", "https://www.ncbi.nlm.nih.gov/snp/"),
    ("database", "NCBI", "ClinVar", "What is known clinically about a variant, with a review-status star rating.", "Open ClinVar", "https://www.ncbi.nlm.nih.gov/clinvar/"),
    ("database", "Broad Institute", "gnomAD", "How common each letter is, across hundreds of thousands of people.", "Open gnomAD", "https://gnomad.broadinstitute.org/"),
    ("book", "NLM", "PubMed", "The papers themselves. Every citation on a card resolves here.", "Open PubMed", "https://pubmed.ncbi.nlm.nih.gov/"),
]
db_cards = "\n".join(
    f'''<article class="lift rise" style="%%CARD%%; padding: 24px; display: flex; flex-direction: column; gap: 12px; animation-delay: {i*70}ms">
<div style="display: flex; justify-content: space-between; align-items: center">%%I:{ic}:20:INK2%%<span style="%%EYEBROW%%">{org}</span></div>
<h3 style="%%H%%; font-size: 26px; line-height: 1.2">{name}</h3>
<p style="%%P%%">{desc}</p>
<a href="{url}" target="_blank" rel="noopener" class="nudge" style="%%LINK%%; margin-top: auto">{cta}%%I:arrowur:13:ACCINK%%</a>
</article>''' for i, (ic, org, name, desc, cta, url) in enumerate(dbs))

moves = [
    ("Open the rsID on dbSNP", "Confirm the gene, the chromosome and which letters exist at that spot."),
    ("Look it up on gnomAD", "See how common your letter is. Rare isn't the same as risky."),
    ("Read the abstract on PubMed", "Check who was studied, how many people, and what was actually measured."),
]
move_rows = "\n".join(
    f'<li style="display: grid; grid-template-columns: 28px minmax(0, 1fr); gap: 14px; padding: 14px 0; border-top: 1px solid %%LINE%%"><span style="width: 28px; height: 28px; border-radius: 50%; border: 1px solid %%LINE2%%; display: flex; align-items: center; justify-content: center; font-family: %%MONO%%; font-size: 11px; color: %%INK%%">{i+1}</span><div><span style="font-size: 15px; font-weight: 500">{t}</span><p style="%%P%%; margin-top: 4px">{d}</p></div></li>'
    for i, (t, d) in enumerate(moves))

html = f'''<div style="background: %%BG%%; color: %%INK%%; font-family: %%SANS%%; -webkit-font-smoothing: antialiased">
%%SHELL:1:5%%
<main style="%%WRAP%%; padding-top: 48px; padding-bottom: 80px">
<section style="display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-end; justify-content: space-between">
<div class="rise" style="display: flex; flex-direction: column; gap: 16px; max-width: 860px">
<span style="%%EYEBROW%%">Sources &amp; study material</span>
<h1 style="%%H%%; font-size: 48px; line-height: 1.08; letter-spacing: -0.025em">The research behind every card — and the skills to check it yourself.</h1>
<p style="%%P%%; font-size: 16px; max-width: 620px">Nothing here is my opinion. Each card cites where it came from, and this page teaches you to read those sources without me.</p>
</div>
<span class="rise" style="display: inline-flex; align-items: center; gap: 8px; height: 36px; padding: 0 14px; border-radius: 999px; border: 1px solid %%LINE%%; background: %%FILL%%; font-family: %%MONO%%; font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; color: %%INK%%; animation-delay: 120ms"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex: none; color: %%ACC%%"><path class="draw" d="M20 6 9 17l-5-5"></path></svg>33 citations checked · Dec 2026</span>
</section>
<section style="margin-top: 40px; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr)); gap: 16px">
{db_cards}
</section>
<section style="margin-top: 56px; display: flex; flex-wrap: wrap; gap: 40px; align-items: flex-start">
<div style="flex: 999 1 520px; min-width: 0">
<span style="%%EYEBROW%%">Study path</span>
<h2 style="%%H%%; margin-top: 12px; font-size: 32px; line-height: 1.15">Skills you'll build</h2>
<p style="%%P%%; margin-top: 12px">Seven short lessons, in order. The hands-on ones end with a real marker from your file to practise on.</p>
<ol style="list-style: none; margin: 24px 0 0; padding: 0; display: flex; flex-direction: column">
{chr(10).join(study_rows)}
</ol>
</div>
<div style="flex: 1 1 380px; min-width: 0; display: flex; flex-direction: column; gap: 16px">
<div style="%%CARD%%; padding: 24px">
<span style="%%EYEBROW%%">Check any card in three moves</span>
<ol style="list-style: none; margin: 12px 0 0; padding: 0">
{move_rows}
</ol>
</div>
<div style="border: 1px solid %%LINE%%; border-radius: 20px; padding: 24px; display: flex; flex-direction: column; gap: 16px">
<span style="%%EYEBROW%%">How evidence is rated</span>
<div style="display: grid; grid-template-columns: 124px minmax(0, 1fr); gap: 14px 16px; align-items: baseline">
%%EV:3%%<p style="%%P%%">Replicated in large studies, with a known biological mechanism.</p>
%%EV:2%%<p style="%%P%%">Replicated, but the effect is small or the results are mixed.</p>
%%EV:1%%<p style="%%P%%">One or a few studies so far, or later work that disagrees. Treat it as a curiosity.</p>
</div>
</div>
</div>
</section>
<section style="margin-top: 64px">
<div style="display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; flex-wrap: wrap">
<div style="display: flex; flex-direction: column; gap: 12px"><span style="%%EYEBROW%%">Research</span><h2 style="%%H%%; font-size: 32px; line-height: 1.15">Every paper, and what it actually found</h2></div>
<p style="%%P%%; max-width: 420px">Original studies rather than summaries of summaries. Where later research disagreed, that is cited too.</p>
</div>
<div style="margin-top: 24px; display: flex; gap: 8px; flex-wrap: wrap">{chips}</div>
<div style="margin-top: 24px; columns: 2 480px; column-gap: 16px">
{chr(10).join(group(n, p) for n, p in GROUPS)}
</div>
</section>
<div style="margin-top: 40px; %%CARD%%; padding: 20px 24px; display: flex; align-items: center; gap: 12px; flex-wrap: wrap">
%%I:info:16:INK2%%<span style="font-size: 14px; line-height: 1.5; color: %%INK2%%; flex: 1; min-width: 240px">Spotted an error? Every source is linked so you can check my reading of it. Tell me at [YOUR CONTACT].</span>
<span style="%%EYEBROW%%">Association, not destiny</span>
</div>
</main>
</div>
'''
open("tpl_sources.html", "w").write(html)
print(len(html))
