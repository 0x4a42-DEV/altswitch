export type PricingVibe = "free" | "freemium" | "paid" | "oss";

export interface Alternative {
  slug: string;
  name: string;
  oneLiner: string;
  pricing: PricingVibe;
  website: string;
  affiliateParam?: string;
  /** Short honest bullets */
  pros: string[];
  cons: string[];
  /** Who should pick this */
  bestFor: string;
  /** Plain-language pricing notes (not a live price crawl) */
  pricingNotes: string;
}

export interface Tool {
  slug: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  website: string;
  featured: boolean;
  alternatives: Alternative[];
  /** Optional SEO overrides (fall back to generated defaults) */
  seoTitle?: string;
  seoDescription?: string;
  h1?: string;
  /** Extra intro paragraph under the description */
  intro?: string;
  /** Decision-oriented verdict under the intro. Rendered only when present. */
  verdict?: string;
  /** Scannable "job → pick" rows under the intro */
  quickPicks?: { useCase: string; pick: string; slugs?: string[] }[];
  /**
   * Pricing-model and switching comparison. Facts only — no invented prices.
   * Rendered only when present.
   */
  pricingCompare?: {
    heading: string;
    intro: string;
    rows: {
      name: string;
      slug?: string;
      billing: string;
      migration: string;
      dealbreaker: string;
    }[];
  };
  /** Optional highlighted section, e.g. "Open-source X alternatives" */
  ossSection?: { heading: string; intro: string; slugs: string[] };
  /** Scannable when / poor-fit notes. Rendered only when present. */
  compareGuide?: {
    heading: string;
    intro: string;
    rows: { title: string; slugs: string[]; when: string; skip: string }[];
  };
  /** Practical migration notes. Rendered only when present. */
  switchGuide?: {
    heading: string;
    intro: string;
    steps: { title: string; body: string }[];
  };
  /** Page-specific FAQs. When set, they replace the generated set. */
  faqs?: { question: string; answer: string }[];
}

export interface Subscriber {
  email: string;
  source?: string;
  toolSlug?: string;
  createdAt: string;
}

/** One side of a head-to-head `/vs/[slug]` page. Facts come from catalog notes. */
export interface VsSide {
  /** Affiliate / catalog slug passed to `affiliateUrl()`. */
  slug: string;
  name: string;
  website: string;
  pricing: PricingVibe;
  oneLiner: string;
  bestFor: string;
  pricingNotes: string;
  pros: string[];
  cons: string[];
}

export interface VsTableRow {
  label: string;
  partner: string;
  incumbent: string;
}

export interface VsStep {
  title: string;
  body: string;
}

/** Dedicated partner-vs-incumbent comparison. One side is always a wired partner. */
export interface VsComparison {
  slug: string;
  category: string;
  /** `/alternatives/[slug]` page for the incumbent. */
  incumbentToolSlug: string;
  partner: VsSide;
  incumbent: VsSide;
  seoTitle: string;
  seoDescription: string;
  h1: string;
  intro: string;
  verdict: string;
  table: VsTableRow[];
  differences: VsStep[];
  choosePartner: string[];
  chooseIncumbent: string[];
  switching: VsStep[];
  faqs: { question: string; answer: string }[];
  relatedSlugs: string[];
  /**
   * Extra `/alternatives/[slug]` pages that should also list this comparison.
   * Used when the second product is not itself a catalog incumbent.
   */
  alsoOnToolSlugs?: string[];
  /**
   * Hide the incumbent Visit button. Used for declined programs where the
   * site does not send traffic (HubSpot).
   */
  hideIncumbentVisit?: boolean;
}
