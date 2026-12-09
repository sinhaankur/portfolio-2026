/**
 * Shared DNA summary type.
 *
 * The public DNA page is now upload-only: a raw genotyping file is parsed
 * entirely in the browser (lib/dna-parse.ts) into this shape and rendered by
 * <DnaVisualization>. No personal genome data ships with the site, so the
 * previous AES-GCM decryption path has been removed. (Kept this filename to
 * avoid churn across the components that import the type.)
 */

export type DnaSummary = {
  meta: {
    source: string
    derivedAt: string
    totalSnps: number
    note: string
    /** Detected provider ("MyHeritage" / "23andMe" / "AncestryDNA"), for the
     *  provenance card. "Your uploaded raw DNA" when it can't be told apart. */
    provider?: string
    /** How many curated markers (out of the panel) were present on this chip. */
    markersFound?: number
  }
  chromosomes: { name: string; snps: number; heterozygosity: number }[]
  genotypeClasses: {
    homozygous: number
    heterozygous: number
    noCall: number
  }
  sample: { c: string; g: string }[]
  /** Curated trait panel: marker id -> genotype. */
  traits?: Record<string, string>
  /**
   * Where each matched curated marker sits on the genome, read straight from the
   * user's own file (chr + base position). Powers the "where your 41 markers sit"
   * chromosome scatter — real data, no hand-maintained coordinate table.
   */
  markerLoci?: Record<string, { chr: string; pos: number }>
}
