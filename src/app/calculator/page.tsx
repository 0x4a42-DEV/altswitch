import type { Metadata } from "next";
import Link from "next/link";
import { siteOrigin } from "@/lib/site";
import {
  parseCalculatorSearchParams,
} from "@/lib/calculator";
import SeatTaxCalculator from "@/components/SeatTaxCalculator";

const siteUrl = siteOrigin();

const title = "SaaS Seat-Tax Calculator (2026)";
const description =
  "Estimate annual per-seat and usage cost for Freshdesk, Zendesk, Pipedrive, Salesforce, Mailchimp, Typeform, Calendly, Airtable, Zapier, or Heroku against wired AltSwitch alternatives.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${siteUrl}/calculator` },
  openGraph: {
    title: `${title} | AltSwitch`,
    description,
    url: `${siteUrl}/calculator`,
    type: "website",
    siteName: "AltSwitch",
  },
  twitter: {
    card: "summary",
    title: `${title} | AltSwitch`,
    description,
  },
};

type Props = {
  searchParams: Promise<{
    tool?: string | string[];
    seats?: string | string[];
    usage?: string | string[];
  }>;
};

export default async function CalculatorPage({ searchParams }: Props) {
  const params = await searchParams;
  const initial = parseCalculatorSearchParams(params);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "SaaS Seat-Tax Calculator",
    description,
    url: `${siteUrl}/calculator`,
    applicationCategory: "BusinessApplication",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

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
            <span className="text-zinc-800">Seat-tax calculator</span>
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
            SaaS Seat-Tax Calculator
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-zinc-600">
            Estimate the annual bill of a legacy per-seat or usage tool, then
            compare it with a wired flat-rate or open-source alternative.
            Estimated public list pricing (verify current tiers on vendor
            site). Some links may earn us a commission.{" "}
            <Link href="/disclosure" className="text-indigo-600 hover:underline">
              Disclosure
            </Link>
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12">
        <SeatTaxCalculator initial={initial} />
        <p className="mt-10 text-sm text-zinc-600">
          Want the write-up behind a matchup?{" "}
          <Link href="/vs" className="text-indigo-600 hover:underline">
            Head-to-head comparisons
          </Link>
          {" · "}
          <Link href="/" className="text-indigo-600 hover:underline">
            Directory
          </Link>
        </p>
      </section>
    </div>
  );
}
