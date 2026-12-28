import type { Metadata } from "next";
import Link from "next/link";
import { getAllVsComparisons, vsHubJsonLd } from "@/lib/vs";
import { siteOrigin } from "@/lib/site";

const siteUrl = siteOrigin();

const title = "Head-to-head comparisons (2026)";
const description =
  "Focused X vs Y pages: Gorgias vs Freshdesk, Close vs Pipedrive, beehiiv vs MailerLite, Make vs n8n, and other partner matchups against catalog incumbents.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${siteUrl}/vs` },
  openGraph: {
    title: `${title} | AltSwitch`,
    description,
    url: `${siteUrl}/vs`,
    type: "website",
    siteName: "AltSwitch",
  },
  twitter: {
    card: "summary",
    title: `${title} | AltSwitch`,
    description,
  },
};

export default function VsHubPage() {
  const comparisons = getAllVsComparisons();
  const jsonLd = vsHubJsonLd(siteUrl);

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="border-b border-zinc-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-12">
          <p className="text-sm text-zinc-500">
            <Link href="/" className="hover:text-indigo-600">
              Directory
            </Link>
            <span className="mx-2">/</span>
            <span className="text-zinc-800">Head-to-head</span>
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
            Head-to-head comparisons
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-zinc-600">
            Each page compares one of our partner tools with a catalog
            incumbent. Pricing notes come from our directory cards — confirm
            current plans on the vendor site. Some links may earn us a
            commission.{" "}
            <Link href="/disclosure" className="text-indigo-600 hover:underline">
              Disclosure
            </Link>
          </p>
          <p className="mt-4 text-sm text-zinc-600">
            Need a bill estimate first?{" "}
            <Link href="/calculator" className="text-indigo-600 hover:underline">
              Open the SaaS seat-tax calculator
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12">
        <ul className="grid gap-4 sm:grid-cols-2">
          {comparisons.map((row) => (
            <li key={row.slug}>
              <Link
                href={`/vs/${row.slug}`}
                className="group flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-indigo-300 hover:shadow-md"
              >
                <p className="text-sm text-zinc-500">{row.category}</p>
                <p className="mt-1 text-lg font-semibold text-zinc-900 group-hover:text-indigo-600">
                  {row.partner.name} vs {row.incumbent.name}
                </p>
                <p className="mt-2 flex-1 text-sm text-zinc-600">{row.verdict}</p>
                <p className="mt-4 text-sm font-medium text-indigo-600">
                  Read the comparison →
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
