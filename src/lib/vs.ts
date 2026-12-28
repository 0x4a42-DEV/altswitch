import { vsComparisons } from "@/data/vs";
import type { VsComparison } from "./types";
import { getToolBySlug } from "./data";

export function getAllVsComparisons(): VsComparison[] {
  return vsComparisons;
}

export function getAllVsSlugs(): string[] {
  return vsComparisons.map((row) => row.slug);
}

export function getVsBySlug(slug: string): VsComparison | undefined {
  return vsComparisons.find((row) => row.slug === slug);
}

/** Head-to-head pages that belong on an incumbent `/alternatives/[slug]` page. */
export function getVsForIncumbent(toolSlug: string): VsComparison[] {
  return vsComparisons.filter(
    (row) =>
      row.incumbentToolSlug === toolSlug ||
      (row.alsoOnToolSlugs ?? []).includes(toolSlug),
  );
}

export function relatedVsComparisons(
  comparison: VsComparison,
): VsComparison[] {
  return comparison.relatedSlugs
    .map((slug) => getVsBySlug(slug))
    .filter((row): row is VsComparison => Boolean(row));
}

export function vsPageJsonLd(comparison: VsComparison, siteUrl: string) {
  const path = `/vs/${comparison.slug}`;
  const url = `${siteUrl}${path}`;
  const incumbent = getToolBySlug(comparison.incumbentToolSlug);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: comparison.h1,
        description: comparison.seoDescription,
        url,
        isPartOf: {
          "@type": "WebSite",
          name: "AltSwitch",
          url: siteUrl,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Directory",
            item: siteUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Head-to-head",
            item: `${siteUrl}/vs`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: `${comparison.partner.name} vs ${comparison.incumbent.name}`,
            item: url,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: comparison.faqs.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: f.answer,
          },
        })),
      },
      {
        "@type": "ItemList",
        name: `${comparison.partner.name} vs ${comparison.incumbent.name}`,
        numberOfItems: 2,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: comparison.partner.name,
            url: comparison.partner.website,
            description: comparison.partner.oneLiner,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: comparison.incumbent.name,
            url: incumbent?.website ?? comparison.incumbent.website,
            description: comparison.incumbent.oneLiner,
          },
        ],
      },
    ],
  };
}

export function vsHubJsonLd(siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: "Head-to-head comparisons",
        description:
          "Focused comparisons of AltSwitch partner tools against catalog incumbents.",
        url: `${siteUrl}/vs`,
      },
      {
        "@type": "ItemList",
        name: "Head-to-head comparisons",
        numberOfItems: vsComparisons.length,
        itemListElement: vsComparisons.map((row, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: `${row.partner.name} vs ${row.incumbent.name}`,
          url: `${siteUrl}/vs/${row.slug}`,
          description: row.seoDescription,
        })),
      },
    ],
  };
}
