/**
 * DNA_CITATIONS — the primary research behind every trait the reader reports.
 *
 * Each entry is the actual published paper (or authoritative note) a trait
 * card draws on, grouped by topic, every URL PubMed/DOI-verified (Dec 2026).
 * Ported from the "Read your DNA" design board's Sources view. The point is
 * checkability: every claim on the page can be traced to the source that
 * supports it — and several entries are honest nulls (meta-analyses that found
 * no effect), kept so the tool never overstates.
 */

export type Citation = {
  authors: string
  journal: string
  /** Publication year, or "—" for undated company/reference notes. */
  year: string
  title: string
  /** One honest sentence on what the paper actually showed. */
  summary: string
  url: string
  /** Where the link points, for the chip: PubMed · DOI · FDA · PDF · Web · News. */
  kind: "PubMed" | "DOI" | "FDA" | "PDF" | "Web" | "News" | "Company note"
}

export type CitationGroup = { group: string; cites: Citation[] }

/** 33 verified primary sources, grouped by topic. */
export const DNA_CITATIONS: CitationGroup[] = [
  {
    group: "Diet",
    cites: [
      {
        authors: "Enattah et al.",
        journal: "Nature Genetics",
        year: "2002",
        title: "Identification of a variant associated with adult-type hypolactasia",
        summary: "Linked the C/T−13910 variant to lactase persistence; its frequency in 1,047 samples matched how common the trait is in four populations.",
        url: "https://pubmed.ncbi.nlm.nih.gov/11788828/",
        kind: "PubMed",
      },
      {
        authors: "Sachse et al.",
        journal: "Br J Clin Pharmacol",
        year: "1999",
        title: "Functional significance of a C→A polymorphism in intron 1 of the cytochrome P450 CYP1A2 gene tested with caffeine",
        summary: "In 185 non-smokers genotype made no difference; in 51 smokers, A/A carriers showed higher enzyme activity.",
        url: "https://pubmed.ncbi.nlm.nih.gov/10233211/",
        kind: "PubMed",
      },
      {
        authors: "Wang et al.",
        journal: "The Lancet",
        year: "2010",
        title: "Common genetic determinants of vitamin D insufficiency: a genome-wide association study",
        summary: "In about 34,000 people of European descent, a GC variant (rs2282679) was the strongest of three loci tied to vitamin D levels.",
        url: "https://pubmed.ncbi.nlm.nih.gov/20541252/",
        kind: "PubMed",
      },
      {
        authors: "Cornelis et al.",
        journal: "JAMA",
        year: "2006",
        title: "Coffee, CYP1A2 genotype, and risk of myocardial infarction",
        summary: "More coffee went with higher heart-attack risk only in carriers of the slower C allele.",
        url: "https://pubmed.ncbi.nlm.nih.gov/16522833/",
        kind: "PubMed",
      },
    ],
  },
  {
    group: "Traits",
    cites: [
      {
        authors: "Kim et al.",
        journal: "Science",
        year: "2003",
        title: "Positional cloning of the human quantitative trait locus underlying taste sensitivity to phenylthiocarbamide",
        summary: "Three common TAS2R38 variants, forming five haplotypes, explained who can and can't taste PTC.",
        url: "https://pubmed.ncbi.nlm.nih.gov/12595690/",
        kind: "PubMed",
      },
      {
        authors: "Yoshiura et al.",
        journal: "Nature Genetics",
        year: "2006",
        title: "A SNP in the ABCC11 gene is the determinant of human earwax type",
        summary: "One letter decides wet or dry earwax: A/A is dry, any G is wet.",
        url: "https://pubmed.ncbi.nlm.nih.gov/16444273/",
        kind: "PubMed",
      },
      {
        authors: "Sturm et al.",
        journal: "Am J Hum Genet",
        year: "2008",
        title: "A single SNP in an evolutionary conserved region within intron 86 of the HERC2 gene determines human blue-brown eye color",
        summary: "Of 92 SNPs tested in up to 3,000 Europeans, rs12913832 predicted blue versus brown best.",
        url: "https://pubmed.ncbi.nlm.nih.gov/18252222/",
        kind: "PubMed",
      },
      {
        authors: "Eiberg et al.",
        journal: "Human Genetics",
        year: "2008",
        title: "Blue eye color in humans may be caused by a perfectly associated founder mutation in a regulatory element located within the HERC2 gene inhibiting OCA2 expression",
        summary: "Blue-eyed people in Denmark, Turkey and Jordan shared one haplotype here, pointing to a single founder.",
        url: "https://pubmed.ncbi.nlm.nih.gov/18172690/",
        kind: "PubMed",
      },
    ],
  },
  {
    group: "Origins",
    cites: [
      {
        authors: "Itan et al.",
        journal: "PLoS Comput Biol",
        year: "2009",
        title: "The origins of lactase persistence in Europe",
        summary: "Simulations place the first selection for lactase persistence among dairy farmers about 7,500 years ago, between the central Balkans and central Europe.",
        url: "https://pubmed.ncbi.nlm.nih.gov/19714206/",
        kind: "PubMed",
      },
      {
        authors: "Kamberov et al.",
        journal: "Cell",
        year: "2013",
        title: "Modeling recent human evolution in mice by expression of a selected EDAR variant",
        summary: "EDAR 370A likely arose in central China about 30,000 years ago; mice carrying it grew thicker hair and more sweat glands.",
        url: "https://doi.org/10.1016/j.cell.2013.01.016",
        kind: "DOI",
      },
      {
        authors: "Nielsen et al.",
        journal: "Nature",
        year: "2017",
        title: "Tracing the peopling of the world through genomics",
        summary: "A review of how modern and ancient genomes trace humans out of Africa and across the world.",
        url: "https://pubmed.ncbi.nlm.nih.gov/28102248/",
        kind: "PubMed",
      },
    ],
  },
  {
    group: "The helix",
    cites: [
      {
        authors: "Watson & Crick",
        journal: "Nature",
        year: "1953",
        title: "Molecular structure of nucleic acids: a structure for deoxyribose nucleic acid",
        summary: "Proposed the double helix: two strands running opposite ways, held together by A–T and G–C pairs.",
        url: "https://doi.org/10.1038/171737a0",
        kind: "DOI",
      },
      {
        authors: "Franklin & Gosling",
        journal: "Nature",
        year: "1953",
        title: "Molecular configuration in sodium thymonucleate",
        summary: "X-ray diffraction of DNA fibres — the data that made a helical model checkable.",
        url: "https://doi.org/10.1038/171740a0",
        kind: "DOI",
      },
    ],
  },
  {
    group: "Fitness & wellness",
    cites: [
      {
        authors: "Yang et al.",
        journal: "Am J Hum Genet",
        year: "2003",
        title: "ACTN3 genotype is associated with human elite athletic performance",
        summary: "Elite Australian sprint and power athletes carried the working 577R version more often than controls.",
        url: "https://pubmed.ncbi.nlm.nih.gov/12879365/",
        kind: "PubMed",
      },
      {
        authors: "Bouchard et al.",
        journal: "J Appl Physiol",
        year: "1999",
        title: "Familial aggregation of VO2max response to exercise training: results from the HERITAGE Family Study",
        summary: "Sedentary adults on the same 20-week program improved by very different amounts, and the differences clustered in families.",
        url: "https://pubmed.ncbi.nlm.nih.gov/?term=Familial+aggregation+of+VO2max+response+to+exercise+training+HERITAGE",
        kind: "PubMed",
      },
      {
        authors: "Brooks et al.",
        journal: "PLoS Medicine",
        year: "2009",
        title: "The alcohol flushing response: an unrecognized risk factor for esophageal cancer from alcohol consumption",
        summary: "The ALDH2 flush variant, carried by roughly 540 million people, raises oesophageal-cancer risk from drinking.",
        url: "https://pubmed.ncbi.nlm.nih.gov/19320537/",
        kind: "PubMed",
      },
    ],
  },
  {
    group: "Stress & skin",
    cites: [
      {
        authors: "Chen et al.",
        journal: "Am J Hum Genet",
        year: "2004",
        title: "Functional analysis of genetic variation in catechol-O-methyltransferase (COMT): effects on mRNA, protein, and enzyme activity in postmortem human brain",
        summary: "In 108 brains, Val158Met changed COMT protein levels and activity — not how much of the gene was read.",
        url: "https://pubmed.ncbi.nlm.nih.gov/15457404/",
        kind: "PubMed",
      },
      {
        authors: "Lee & Prescott",
        journal: "Psychiatric Genetics",
        year: "2014",
        title: "Association of the catechol-O-methyltransferase (COMT) Val158Met polymorphism and anxiety-related traits: a meta-analysis",
        summary: "Across 27 studies and nearly 16,000 people, no overall link between Val158Met and anxiety traits.",
        url: "https://pubmed.ncbi.nlm.nih.gov/24300663/",
        kind: "PubMed",
      },
      {
        authors: "Bakermans-Kranenburg & van IJzendoorn",
        journal: "Psychiatric Genetics",
        year: "2014",
        title: "A sociability gene? Meta-analysis of oxytocin receptor genotype effects in humans",
        summary: "Found no significant link between OXTR rs53576 and social behaviour.",
        url: "https://pubmed.ncbi.nlm.nih.gov/?term=A+sociability+gene+meta-analysis+oxytocin+receptor+genotype",
        kind: "PubMed",
      },
      {
        authors: "Li et al.",
        journal: "PLoS One",
        year: "2015",
        title: "Association of oxytocin receptor gene (OXTR) rs53576 polymorphism with sociality: a meta-analysis",
        summary: "Re-pooled with newer studies: a small effect on general sociality, none on close relationships — so the question stays open.",
        url: "https://doi.org/10.1371/journal.pone.0131820",
        kind: "DOI",
      },
      {
        authors: "Valverde et al.",
        journal: "Nature Genetics",
        year: "1995",
        title: "Variants of the melanocyte-stimulating hormone receptor gene are associated with red hair and fair skin in humans",
        summary: "MC1R variants appeared in over 80% of people with red hair or fair skin that tans poorly, and under 4% of good tanners.",
        url: "https://pubmed.ncbi.nlm.nih.gov/7581459/",
        kind: "PubMed",
      },
      {
        authors: "Han et al.",
        journal: "PLoS Genetics",
        year: "2008",
        title: "A genome-wide association study identifies novel alleles associated with hair color and skin pigmentation",
        summary: "In over 10,000 people of European ancestry, IRF4 rs12203592 was tied to hair, skin and eye colour and to tanning response.",
        url: "https://pubmed.ncbi.nlm.nih.gov/18483556/",
        kind: "PubMed",
      },
      {
        authors: "Garg et al.",
        journal: "Arch Dermatol",
        year: "2001",
        title: "Psychological stress perturbs epidermal permeability barrier homeostasis",
        summary: "In 27 students, skin-barrier recovery slowed during exams — most for those whose stress rose most.",
        url: "https://pubmed.ncbi.nlm.nih.gov/11176661/",
        kind: "PubMed",
      },
    ],
  },
  {
    group: "Reading & using DNA",
    cites: [
      {
        authors: "Sender, Fuchs & Milo",
        journal: "PLoS Biology",
        year: "2016",
        title: "Revised estimates for the number of human and bacteria cells in the body",
        summary: "About 30 trillion human cells in a reference adult, most of them red blood cells — which carry no nucleus.",
        url: "https://doi.org/10.1371/journal.pbio.1002533",
        kind: "DOI",
      },
      {
        authors: "DNA Genotek",
        journal: "Company note",
        year: "—",
        title: "8 facts most people don't know about DNA from saliva",
        summary: "From the maker of saliva kits: up to 74% of the DNA in saliva comes from white blood cells, not cheek cells.",
        url: "https://blog.dnagenotek.com/8-facts-most-people-dont-know-about-dna-from-saliva",
        kind: "Web",
      },
      {
        authors: "Illumina",
        journal: "Workflow document",
        year: "—",
        title: "Infinium whole-genome genotyping workflow",
        summary: "Overnight amplification, enzymatic fragmentation, overnight hybridisation to 50-letter bead probes, then single-base extension, staining and imaging.",
        url: "https://assets.illumina.com/content/dam/illumina-marketing/documents/products/workflows/workflow_infinium.pdf",
        kind: "PDF",
      },
      {
        authors: "JoVE",
        journal: "J Vis Exp",
        year: "2013",
        title: "Infinium assay for large-scale SNP genotyping applications",
        summary: "A filmed, step-by-step lab protocol; a good scan shows bright, distinct red and green signals.",
        url: "https://doi.org/10.3791/50683",
        kind: "DOI",
      },
      {
        authors: "Weedon et al.",
        journal: "BMJ",
        year: "2021",
        title: "Use of SNP chips to detect rare pathogenic variants: retrospective, population based diagnostic evaluation",
        summary: "Chips were over 99% accurate for common variants, but only 16% of very rare heterozygous calls were confirmed by sequencing.",
        url: "https://doi.org/10.1136/bmj.n214",
        kind: "DOI",
      },
      {
        authors: "Tandy-Connor et al.",
        journal: "Genetics in Medicine",
        year: "2018",
        title: "False-positive results released by direct-to-consumer genetic tests highlight the importance of clinical confirmation testing for appropriate patient care",
        summary: "In 49 patients' samples, 40% of variants reported in consumer raw data were false positives on clinical testing.",
        url: "https://doi.org/10.1038/gim.2018.38",
        kind: "DOI",
      },
      {
        authors: "US FDA",
        journal: "Drug safety communication",
        year: "2010",
        title: "Reduced effectiveness of Plavix (clopidogrel) in patients who are poor metabolizers of the drug",
        summary: "Added a boxed warning in March 2010; an estimated 2–14% of people are CYP2C19 poor metabolizers.",
        url: "https://www.fda.gov/drugs/postmarket-drug-safety-information-patients-and-providers/fda-drug-safety-communication-reduced-effectiveness-plavix-clopidogrel-patients-who-are-poor",
        kind: "FDA",
      },
      {
        authors: "NIST STRBase",
        journal: "Reference",
        year: "2017",
        title: "Core STR loci used in human identity testing",
        summary: "Since 1 January 2017, US CODIS profiles use 20 core STR loci: the original 13 plus 7 more.",
        url: "https://strbase-archive.nist.gov/coreSTRs.htm",
        kind: "Web",
      },
      {
        authors: "Erlich et al.",
        journal: "Science",
        year: "2018",
        title: "Identity inference of genomic data using long-range familial searches",
        summary: "Projected that about 60% of searches for people of European descent would find a third cousin or closer.",
        url: "https://doi.org/10.1126/science.aau4832",
        kind: "DOI",
      },
      {
        authors: "Bloomberg",
        journal: "News",
        year: "2019",
        title: "DNA site that helps cold-case sleuths curbs access for cops",
        summary: "GEDmatch, used in the Golden State Killer case, began requiring users to opt in to police searches.",
        url: "https://www.bloomberg.com/news/articles/2019-06-10/dna-site-that-helps-cold-case-sleuths-curbs-access-for-police",
        kind: "News",
      },
    ],
  },
]

/** Flat count for the view header ("33 sources"). */
export const DNA_CITATION_COUNT = DNA_CITATIONS.reduce((n, g) => n + g.cites.length, 0)
