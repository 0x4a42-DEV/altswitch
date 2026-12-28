import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { affiliateUrl, isSponsoredOutbound } from "@/lib/affiliate";
import { siteOrigin } from "@/lib/site";
import {
  getAllVsSlugs,
  getVsBySlug,
  relatedVsComparisons,
  vsPageJsonLd,
} from "@/lib/vs";
import { getToolBySlug } from "@/lib/data";
import NewsletterForm from "@/components/NewsletterForm";
import OssHostingCta from "@/components/OssHostingCta";

type Props = { params: Promise<{ slug: string }> };

const siteUrl = siteOrigin();

export const dynamicParams = false;

export async function generateStaticParams() {
  return getAllVsSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const comparison = getVsBySlug(slug);
  if (!comparison) return { title: "Not found" };

  const path = `/vs/${comparison.slug}`;
  const url = `${siteUrl}${path}`;
  const socialTitle = `${comparison.seoTitle} | AltSwitch`;

  return {
    title: comparison.seoTitle,
    description: comparison.seoDescription,
    alternates: { canonical: url },
    openGraph: {
      title: socialTitle,
      description: comparison.seoDescription,
      url,
      type: "website",
      siteName: "AltSwitch",
    },
    twitter: {
      card: "summary",
      title: socialTitle,
      description: comparison.seoDescription,
    },
  };
}

function outboundRel(sponsored: boolean): string {
  return sponsored
    ? "sponsored noopener noreferrer"
    : "noopener noreferrer";
}

export default async function VsComparisonPage({ params }: Props) {
  const { slug } = await params;
  const comparison = getVsBySlug(slug);
  if (!comparison) notFound();

  const { partner, incumbent } = comparison;
  const partnerHref = affiliateUrl(partner.website, undefined, {
    slug: partner.slug,
    name: partner.name,
  });
  const partnerSponsored = isSponsoredOutbound(partner.website, undefined, {
    slug: partner.slug,
    name: partner.name,
  });
  const incumbentHref = affiliateUrl(incumbent.website, undefined, {
    slug: incumbent.slug,
    name: incumbent.name,
  });
  const incumbentSponsored = isSponsoredOutbound(incumbent.website, undefined, {
    slug: incumbent.slug,
    name: incumbent.name,
  });
  const related = relatedVsComparisons(comparison);
  const jsonLd = vsPageJsonLd(comparison, siteUrl);
  const showHosting = partner.pricing === "oss" || incumbent.pricing === "oss";
  const alternativesTool = getToolBySlug(comparison.incumbentToolSlug);
  const alternativesLabel = alternativesTool?.name ?? incumbent.name;
  const showCommission = partnerSponsored || incumbentSponsored;
  const showIncumbentVisit = !comparison.hideIncumbentVisit;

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
            <Link href="/vs" className="hover:text-indigo-600">
              Head-to-head
            </Link>
            <span className="mx-2">/</span>
            <span className="text-zinc-800">
              {partner.name} vs {incumbent.name}
            </span>
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
            {comparison.h1}
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-zinc-600">
            {comparison.intro}
          </p>
          {showCommission && (
            <p className="mt-4 text-sm text-zinc-500">
              Some links may earn us a commission.{" "}
              <Link href="/disclosure" className="text-indigo-600 hover:underline">
                Disclosure
              </Link>
            </p>
          )}
          {showHosting && <OssHostingCta />}
          <div className="mt-4 flex flex-wrap gap-3 text-sm">
            <span className="rounded-full bg-zinc-100 px-3 py-1 text-zinc-700">
              {comparison.category}
            </span>
            <a
              href="#verdict"
              className="rounded-full bg-zinc-50 px-3 py-1 text-zinc-700 hover:bg-zinc-100"
            >
              Verdict
            </a>
            <a
              href="#compare"
              className="rounded-full bg-zinc-50 px-3 py-1 text-zinc-700 hover:bg-zinc-100"
            >
              Compare
            </a>
            <a
              href="#choose"
              className="rounded-full bg-zinc-50 px-3 py-1 text-zinc-700 hover:bg-zinc-100"
            >
              Which to pick
            </a>
            <a
              href="#switch"
              className="rounded-full bg-zinc-50 px-3 py-1 text-zinc-700 hover:bg-zinc-100"
            >
              Switch
            </a>
            <a
              href="#faq"
              className="rounded-full bg-zinc-50 px-3 py-1 text-zinc-700 hover:bg-zinc-100"
            >
              FAQ
            </a>
          </div>
        </div>
      </section>

      <section id="verdict" className="scroll-mt-24 bg-zinc-50">
        <div className="mx-auto max-w-5xl px-4 py-12">
          <h2 className="text-xl font-semibold text-zinc-900">Quick verdict</h2>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-zinc-700">
            {comparison.verdict}
          </p>
          {showCommission && (
            <p className="mt-4 text-sm text-zinc-500">
              Some links may earn us a commission.{" "}
              <Link href="/disclosure" className="text-indigo-600 hover:underline">
                Disclosure
              </Link>
            </p>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={partnerHref}
              target="_blank"
              rel={outboundRel(partnerSponsored)}
              className="inline-flex items-center rounded-full bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
            >
              Visit {partner.name} →
            </a>
            {showIncumbentVisit && (
              <a
                href={incumbentHref}
                target="_blank"
                rel={outboundRel(incumbentSponsored)}
                className="inline-flex items-center rounded-full border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 hover:border-indigo-300 hover:text-indigo-700"
              >
                Visit {incumbent.name} →
              </a>
            )}
            <Link
              href={`/alternatives/${comparison.incumbentToolSlug}`}
              className="inline-flex items-center rounded-full bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-800 hover:bg-indigo-50 hover:text-indigo-700"
            >
              All {alternativesLabel} alternatives →
            </Link>
          </div>
        </div>
      </section>

      <section
        id="compare"
        className="mx-auto max-w-5xl scroll-mt-24 px-4 py-12"
      >
        <h2 className="text-xl font-semibold text-zinc-900">
          {partner.name} vs {incumbent.name}
        </h2>
        <p className="mt-2 text-sm text-zinc-500">
          Pricing models from our notes — always verify on the vendor site.
        </p>
        <div className="mt-6 overflow-x-auto rounded-2xl border border-zinc-200 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-4 py-3">Factor</th>
                <th className="px-4 py-3">{partner.name}</th>
                <th className="px-4 py-3">{incumbent.name}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {comparison.table.map((row, i) => (
                <tr
                  key={row.label}
                  className={i === 0 ? "bg-indigo-50/40" : "hover:bg-zinc-50"}
                >
                  <td className="px-4 py-3 font-medium text-zinc-900">
                    {row.label}
                  </td>
                  <td className="px-4 py-3 text-zinc-600">{row.partner}</td>
                  <td className="px-4 py-3 text-zinc-600">{row.incumbent}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <article className="rounded-2xl border border-zinc-200 bg-white p-5">
            <h3 className="text-lg font-semibold text-zinc-900">
              {partner.name}
            </h3>
            <p className="mt-2 text-sm text-zinc-600">{partner.oneLiner}</p>
            <p className="mt-3 text-sm text-zinc-700">
              <span className="font-medium text-zinc-900">Best for: </span>
              {partner.bestFor}
            </p>
            <p className="mt-2 text-sm text-zinc-500">
              <span className="font-medium text-zinc-700">Pricing notes: </span>
              {partner.pricingNotes}
            </p>
            <ul className="mt-3 space-y-1 text-sm text-zinc-700">
              {partner.pros.map((p) => (
                <li key={p} className="flex gap-1.5">
                  <span className="text-emerald-600" aria-hidden>
                    +
                  </span>
                  <span>{p}</span>
                </li>
              ))}
              {partner.cons.map((c) => (
                <li key={c} className="flex gap-1.5">
                  <span className="text-rose-500" aria-hidden>
                    −
                  </span>
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </article>
          <article className="rounded-2xl border border-zinc-200 bg-white p-5">
            <h3 className="text-lg font-semibold text-zinc-900">
              {incumbent.name}
            </h3>
            <p className="mt-2 text-sm text-zinc-600">{incumbent.oneLiner}</p>
            <p className="mt-3 text-sm text-zinc-700">
              <span className="font-medium text-zinc-900">Best for: </span>
              {incumbent.bestFor}
            </p>
            <p className="mt-2 text-sm text-zinc-500">
              <span className="font-medium text-zinc-700">Pricing notes: </span>
              {incumbent.pricingNotes}
            </p>
            <ul className="mt-3 space-y-1 text-sm text-zinc-700">
              {incumbent.pros.map((p) => (
                <li key={p} className="flex gap-1.5">
                  <span className="text-emerald-600" aria-hidden>
                    +
                  </span>
                  <span>{p}</span>
                </li>
              ))}
              {incumbent.cons.map((c) => (
                <li key={c} className="flex gap-1.5">
                  <span className="text-rose-500" aria-hidden>
                    −
                  </span>
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-12">
        <h2 className="text-xl font-semibold text-zinc-900">Key differences</h2>
        <div className="mt-6 grid gap-4">
          {comparison.differences.map((row) => (
            <article
              key={row.title}
              className="rounded-2xl border border-zinc-200 bg-white p-5"
            >
              <h3 className="font-medium text-zinc-900">{row.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                {row.body}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section
        id="choose"
        className="mx-auto max-w-5xl scroll-mt-24 px-4 pb-12"
      >
        <h2 className="text-xl font-semibold text-zinc-900">Which to pick</h2>
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <article className="rounded-2xl border border-zinc-200 bg-white p-5">
            <h3 className="text-base font-semibold text-zinc-900">
              Choose {partner.name} if…
            </h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-zinc-700">
              {comparison.choosePartner.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <a
              href={partnerHref}
              target="_blank"
              rel={outboundRel(partnerSponsored)}
              className="mt-4 inline-flex text-sm font-medium text-indigo-600 hover:text-indigo-500"
            >
              Visit {partner.name} →
            </a>
          </article>
          <article className="rounded-2xl border border-zinc-200 bg-white p-5">
            <h3 className="text-base font-semibold text-zinc-900">
              Choose {incumbent.name} if…
            </h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-zinc-700">
              {comparison.chooseIncumbent.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            {showIncumbentVisit && (
              <a
                href={incumbentHref}
                target="_blank"
                rel={outboundRel(incumbentSponsored)}
                className="mt-4 inline-flex text-sm font-medium text-indigo-600 hover:text-indigo-500"
              >
                Visit {incumbent.name} →
              </a>
            )}
          </article>
        </div>
      </section>

      <section
        id="switch"
        className="mx-auto max-w-5xl scroll-mt-24 px-4 pb-12"
      >
        <h2 className="text-xl font-semibold text-zinc-900">
          Switching from {incumbent.name} to {partner.name}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-600">
          These notes do not list an exit fee. The cost is the next plan plus
          the time to export, rebuild, and run both tools until the new one
          is the one people use.
        </p>
        <ol className="mt-6 space-y-4">
          {comparison.switching.map((step, i) => (
            <li
              key={step.title}
              className="rounded-2xl border border-zinc-200 bg-white p-5"
            >
              <p className="font-medium text-zinc-900">
                {i + 1}. {step.title}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section id="faq" className="mx-auto max-w-5xl scroll-mt-24 px-4 pb-12">
        <h2 className="text-xl font-semibold text-zinc-900">
          FAQ: {partner.name} vs {incumbent.name}
        </h2>
        <dl className="mt-6 space-y-4">
          {comparison.faqs.map((f) => (
            <div
              key={f.question}
              className="rounded-2xl border border-zinc-200 bg-white p-5"
            >
              <dt className="font-medium text-zinc-900">{f.question}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-zinc-600">
                {f.answer}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-12">
        <p className="text-sm text-zinc-600">
          Want the full shortlist?{" "}
          <Link
            href={`/alternatives/${comparison.incumbentToolSlug}`}
            className="text-indigo-600 hover:underline"
          >
            {alternativesLabel} alternatives
          </Link>
          {" · "}
          <Link href="/vs" className="text-indigo-600 hover:underline">
            All head-to-head comparisons
          </Link>
          {" · "}
          <Link href="/calculator" className="text-indigo-600 hover:underline">
            Seat-tax calculator
          </Link>
        </p>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-12">
        <NewsletterForm source="vs" toolSlug={comparison.slug} compact />
      </section>

      {related.length > 0 && (
        <section className="mx-auto max-w-5xl px-4 pb-16">
          <h2 className="text-xl font-semibold text-zinc-900">
            Related head-to-head
          </h2>
          <ul className="mt-4 flex flex-wrap gap-3 text-sm">
            {related.map((row) => (
              <li key={row.slug}>
                <Link
                  href={`/vs/${row.slug}`}
                  className="rounded-full bg-zinc-100 px-3 py-1.5 text-zinc-800 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  {row.partner.name} vs {row.incumbent.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
