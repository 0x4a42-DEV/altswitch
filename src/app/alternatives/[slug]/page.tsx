import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getAllToolSlugs, getToolBySlug, pricingLabel } from "@/lib/data";
import {
  buildFaqs,
  pageJsonLd,
  relatedTools,
  toolsSharingAlternatives,
  tradeoffLine,
  internalToolSlugForAlt,
} from "@/lib/seo";
import { affiliateUrl, isSponsoredOutbound } from "@/lib/affiliate";
import { siteOrigin } from "@/lib/site";
import AlternativeCard from "@/components/AlternativeCard";
import OssHostingCta, { toolShowsOssHosting } from "@/components/OssHostingCta";
import NewsletterForm from "@/components/NewsletterForm";
import ToolCard from "@/components/ToolCard";
import { getVsForIncumbent } from "@/lib/vs";

type Props = { params: Promise<{ slug: string }> };

const siteUrl = siteOrigin();

export async function generateStaticParams() {
  return getAllToolSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) return { title: "Not found" };

  const title = tool.seoTitle ?? `Best ${tool.name} alternatives (2026)`;
  const description =
    tool.seoDescription ??
    `${tool.alternatives.length} SaaS and open-source alternatives to ${tool.name}. ${tool.tagline}`;
  const socialTitle = tool.seoTitle
    ? `${tool.seoTitle} | AltSwitch`
    : `Best ${tool.name} alternatives | AltSwitch`;
  const path = `/alternatives/${tool.slug}`;
  const url = `${siteUrl}${path}`;

  return {
    title,
    description,
    alternates: { canonical: `${siteUrl}${path}` },
    openGraph: {
      title: socialTitle,
      description: tool.seoDescription ?? tool.description,
      url,
      type: "website",
      siteName: "AltSwitch",
    },
    twitter: {
      card: "summary",
      title: socialTitle,
      description,
    },
  };
}

export default async function ToolAlternativesPage({ params }: Props) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) notFound();

  const related = relatedTools(tool, 6);
  const alsoCompare = toolsSharingAlternatives(tool, 4);
  const headToHead = getVsForIncumbent(tool.slug);
  const faqs = buildFaqs(tool);
  const jsonLd = pageJsonLd(tool, faqs, siteUrl);
  const ossAlts = (tool.ossSection?.slugs ?? [])
    .map((s) => tool.alternatives.find((a) => a.slug === s))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));
  const showHosting = toolShowsOssHosting(tool);
  // One page-level line. Hosting buttons stay sponsored, without a per-button badge.
  const hasCommissionLink =
    tool.alternatives.some((alt) => alt.pricing === "oss") ||
    tool.alternatives.some((alt) =>
      isSponsoredOutbound(alt.website, alt.affiliateParam, {
        slug: alt.slug,
        name: alt.name,
      }),
    );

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
            <span className="text-zinc-800">{tool.name}</span>
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
            {tool.h1 ?? `Best ${tool.name} alternatives`}
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-zinc-600">
            {tool.description}
          </p>
          {tool.intro && (
            <p className="mt-3 max-w-2xl text-base text-zinc-600">
              {tool.intro}
            </p>
          )}
          {tool.verdict && (
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-800">
              <span className="font-medium text-zinc-900">Quick verdict. </span>
              {tool.verdict}
            </p>
          )}
          {hasCommissionLink && (
            <p className="mt-4 text-sm text-zinc-500">
              Some links may earn us a commission.{" "}
              <Link href="/disclosure" className="text-indigo-600 hover:underline">
                Disclosure
              </Link>
            </p>
          )}
          {tool.quickPicks && tool.quickPicks.length > 0 && (
            <div className="mt-5 max-w-2xl">
              <p className="text-sm font-medium text-zinc-800">Quick picks</p>
              <ul className="mt-2 divide-y divide-zinc-100 rounded-xl border border-zinc-200 bg-white">
                {tool.quickPicks.map((row) => {
                  const rowAlts = (row.slugs ?? [])
                    .map((slug) =>
                      tool.alternatives.find((alt) => alt.slug === slug),
                    )
                    .filter((alt): alt is NonNullable<typeof alt> =>
                      Boolean(alt),
                    );
                  return (
                    <li
                      key={row.useCase}
                      className="flex flex-col gap-1 px-3 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                    >
                      <span className="text-sm text-zinc-500">{row.useCase}</span>
                      <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm font-medium text-zinc-900">
                        {rowAlts.length > 0
                          ? rowAlts.map((alt, i) => (
                              <span key={alt.slug}>
                                {i > 0 && (
                                  <span className="font-normal text-zinc-400">
                                    {" "}
                                    or{" "}
                                  </span>
                                )}
                                <a
                                  href={`#alt-${alt.slug}`}
                                  className="hover:text-indigo-600"
                                >
                                  {alt.name}
                                </a>
                              </span>
                            ))
                          : row.pick}
                        {rowAlts
                          .filter((alt) =>
                            isSponsoredOutbound(alt.website, alt.affiliateParam, {
                              slug: alt.slug,
                              name: alt.name,
                            }),
                          )
                          .map((alt) => (
                            <a
                              key={`visit-${alt.slug}`}
                              href={affiliateUrl(alt.website, alt.affiliateParam, {
                                slug: alt.slug,
                                name: alt.name,
                              })}
                              target="_blank"
                              rel="sponsored noopener noreferrer"
                              className="font-normal text-indigo-600 hover:underline"
                            >
                              Visit {alt.name} →
                            </a>
                          ))}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
          {showHosting && <OssHostingCta />}
          <div className="mt-4 flex flex-wrap gap-3 text-sm">
            <span className="rounded-full bg-zinc-100 px-3 py-1 text-zinc-700">
              {tool.category}
            </span>
            {tool.slug !== "hubspot" && tool.slug !== "help-scout" && (
              <a
                href={tool.website}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-indigo-50 px-3 py-1 text-indigo-700 hover:bg-indigo-100"
              >
                Official site →
              </a>
            )}
            {headToHead.length > 0 && (
              <a
                href="#head-to-head"
                className="rounded-full bg-zinc-50 px-3 py-1 text-zinc-700 hover:bg-zinc-100"
              >
                Head-to-head
              </a>
            )}
            {tool.compareGuide && tool.compareGuide.rows.length > 0 && (
              <a
                href="#which"
                className="rounded-full bg-zinc-50 px-3 py-1 text-zinc-700 hover:bg-zinc-100"
              >
                Which fits
              </a>
            )}
            {tool.pricingCompare && tool.pricingCompare.rows.length > 0 && (
              <a
                href="#pricing"
                className="rounded-full bg-zinc-50 px-3 py-1 text-zinc-700 hover:bg-zinc-100"
              >
                Pricing
              </a>
            )}
            <a
              href="#compare"
              className="rounded-full bg-zinc-50 px-3 py-1 text-zinc-700 hover:bg-zinc-100"
            >
              Compare
            </a>
            {tool.switchGuide && tool.switchGuide.steps.length > 0 && (
              <a
                href="#switch"
                className="rounded-full bg-zinc-50 px-3 py-1 text-zinc-700 hover:bg-zinc-100"
              >
                Switch
              </a>
            )}
            <a
              href="#faq"
              className="rounded-full bg-zinc-50 px-3 py-1 text-zinc-700 hover:bg-zinc-100"
            >
              FAQ
            </a>
          </div>
        </div>
      </section>

      {headToHead.length > 0 && (
        <section
          id="head-to-head"
          className="mx-auto max-w-5xl scroll-mt-24 px-4 pt-12"
        >
          <h2 className="text-xl font-semibold text-zinc-900">
            Head-to-head with {tool.name}
          </h2>
          <p className="mt-2 max-w-3xl text-sm text-zinc-600">
            Focused comparisons against a partner tool. The full shortlist
            stays on this page.
          </p>
          <ul className="mt-4 flex flex-wrap gap-3 text-sm">
            {headToHead.map((row) => (
              <li key={row.slug}>
                <Link
                  href={`/vs/${row.slug}`}
                  className="rounded-full bg-indigo-50 px-3 py-1.5 text-indigo-700 hover:bg-indigo-100"
                >
                  {row.partner.name} vs {row.incumbent.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {tool.compareGuide && tool.compareGuide.rows.length > 0 && (
        <section
          id="which"
          className="scroll-mt-24 bg-zinc-50"
        >
          <div className="mx-auto max-w-5xl px-4 py-12">
            <h2 className="text-xl font-semibold text-zinc-900">
              {tool.compareGuide.heading}
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-600">
              {tool.compareGuide.intro}
            </p>
            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              {tool.compareGuide.rows.map((row) => {
                const rowAlts = row.slugs
                  .map((slug) => tool.alternatives.find((a) => a.slug === slug))
                  .filter((a): a is NonNullable<typeof a> => Boolean(a));
                const single = rowAlts.length === 1 ? rowAlts[0] : undefined;
                const linked = rowAlts.filter(
                  (alt) => !single || internalToolSlugForAlt(alt)
                );
                return (
                <article
                  key={row.title}
                  className="rounded-2xl border border-zinc-200 bg-white p-5"
                >
                  <h3 className="text-base font-semibold text-zinc-900">
                    {single ? (
                      <a
                        href={`#alt-${single.slug}`}
                        className="hover:text-indigo-600"
                      >
                        {row.title}
                      </a>
                    ) : (
                      row.title
                    )}
                  </h3>
                  {linked.length > 0 && (
                  <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm">
                    {linked.map((alt) => {
                      const internal = internalToolSlugForAlt(alt);
                      return (
                        <span key={alt.slug}>
                          {!single && (
                            <a
                              href={`#alt-${alt.slug}`}
                              className="text-indigo-600 hover:underline"
                            >
                              {alt.name}
                            </a>
                          )}
                          {internal && (
                            <>
                              {!single && " · "}
                              <Link
                                href={`/alternatives/${internal}`}
                                className="text-indigo-600 hover:underline"
                              >
                                {single ? `${alt.name} alternatives` : "alternatives"}
                              </Link>
                            </>
                          )}
                        </span>
                      );
                    })}
                  </p>
                  )}
                  <div className="mt-3 space-y-2 text-sm leading-relaxed">
                    <p>
                      <span className="font-medium text-zinc-900">When. </span>
                      <span className="text-zinc-700">{row.when}</span>
                    </p>
                    <p>
                      <span className="font-medium text-zinc-900">Poor fit. </span>
                      <span className="text-zinc-600">{row.skip}</span>
                    </p>
                  </div>
                </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {tool.pricingCompare && tool.pricingCompare.rows.length > 0 && (
        <section
          id="pricing"
          className="mx-auto max-w-5xl scroll-mt-24 px-4 py-12"
        >
          <h2 className="text-xl font-semibold text-zinc-900">
            {tool.pricingCompare.heading}
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-600">
            {tool.pricingCompare.intro}
          </p>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-zinc-200 bg-white">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold uppercase tracking-wide text-zinc-500">
                <tr>
                  <th className="px-4 py-3">Tool</th>
                  <th className="px-4 py-3">Billing model</th>
                  <th className="px-4 py-3">Setup / migration</th>
                  <th className="px-4 py-3">Dealbreaker</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {tool.pricingCompare.rows.map((row, i) => {
                  const alt = row.slug
                    ? tool.alternatives.find((item) => item.slug === row.slug)
                    : undefined;
                  return (
                    <tr
                      key={row.name}
                      className={i === 0 ? "bg-indigo-50/40" : "hover:bg-zinc-50"}
                    >
                      <td className="px-4 py-3 font-medium text-zinc-900">
                        {alt ? (
                          <a
                            href={`#alt-${alt.slug}`}
                            className="hover:text-indigo-600"
                          >
                            {row.name}
                          </a>
                        ) : (
                          row.name
                        )}
                        {i === 0 && (
                          <span className="ml-2 text-xs font-normal text-zinc-500">
                            (current)
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-zinc-600">{row.billing}</td>
                      <td className="px-4 py-3 text-zinc-600">{row.migration}</td>
                      <td className="px-4 py-3 text-zinc-600">
                        {row.dealbreaker}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tool.ossSection && ossAlts.length > 0 && (
        <section
          id="open-source"
          className="mx-auto max-w-5xl scroll-mt-24 px-4 pt-12"
        >
          <h2 className="text-xl font-semibold text-zinc-900">
            {tool.ossSection.heading}
          </h2>
          <p className="mt-2 max-w-3xl text-sm text-zinc-600">
            {tool.ossSection.intro}
          </p>
          <ul className="mt-4 space-y-2 text-sm text-zinc-700">
            {ossAlts.map((alt) => (
              <li key={`oss-${alt.slug}`}>
                <a
                  href={`#alt-${alt.slug}`}
                  className="font-medium text-indigo-600 hover:underline"
                >
                  {alt.name}
                </a>
                {" — "}
                {alt.oneLiner} <span className="text-zinc-500">{alt.pricingNotes}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section
        id="compare"
        className="mx-auto max-w-5xl scroll-mt-24 px-4 py-12"
      >
        <h2 className="text-xl font-semibold text-zinc-900">
          {tool.name} vs alternatives
        </h2>
        <p className="mt-2 text-sm text-zinc-500">
          Approximate pricing models from our notes — always verify on the
          vendor site. Jump to a card for pros and cons.
        </p>
        <div className="mt-6 overflow-x-auto rounded-2xl border border-zinc-200 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-4 py-3">Tool</th>
                <th className="px-4 py-3">Pricing</th>
                <th className="px-4 py-3">Best for</th>
                <th className="px-4 py-3">Tradeoff</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              <tr className="bg-indigo-50/40">
                <td className="px-4 py-3 font-medium text-zinc-900">
                  {tool.name}
                  <span className="ml-2 text-xs font-normal text-zinc-500">
                    (current)
                  </span>
                </td>
                <td className="px-4 py-3 text-zinc-600">See official site</td>
                <td className="px-4 py-3 text-zinc-600">{tool.tagline}</td>
                <td className="px-4 py-3 text-zinc-600">
                  Strongest ecosystem; switching cost is the main downside.
                </td>
              </tr>
              {tool.alternatives.map((alt) => {
                const internal = internalToolSlugForAlt(alt);
                return (
                  <tr key={alt.slug} className="hover:bg-zinc-50">
                    <td className="px-4 py-3 font-medium text-zinc-900">
                      <a
                        href={`#alt-${alt.slug}`}
                        className="hover:text-indigo-600"
                      >
                        {alt.name}
                      </a>
                      {internal && (
                        <>
                          {" "}
                          <Link
                            href={`/alternatives/${internal}`}
                            className="text-xs font-normal text-indigo-600 hover:underline"
                          >
                            page
                          </Link>
                        </>
                      )}
                    </td>
                    <td className="px-4 py-3 text-zinc-600">
                      {pricingLabel(alt.pricing)}
                    </td>
                    <td className="px-4 py-3 text-zinc-600">{alt.bestFor}</td>
                    <td className="px-4 py-3 text-zinc-600">
                      {tradeoffLine(alt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-12">
        <h2 className="text-xl font-semibold text-zinc-900">
          {tool.alternatives.length} alternatives
        </h2>
        {hasCommissionLink && (
          <p className="mt-2 text-sm text-zinc-500">
            Some links may earn us a commission.{" "}
            <Link href="/disclosure" className="text-indigo-600 hover:underline">
              Disclosure
            </Link>
          </p>
        )}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {tool.alternatives.map((alt) => (
            <AlternativeCard key={alt.slug} alt={alt} />
          ))}
        </div>
      </section>

      {tool.switchGuide && tool.switchGuide.steps.length > 0 && (
        <section id="switch" className="mx-auto max-w-5xl scroll-mt-24 px-4 pb-12">
          <h2 className="text-xl font-semibold text-zinc-900">
            {tool.switchGuide.heading}
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-600">
            {tool.switchGuide.intro}
          </p>
          <ol className="mt-6 space-y-4">
            {tool.switchGuide.steps.map((step, i) => (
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
      )}

      <section id="faq" className="mx-auto max-w-5xl scroll-mt-24 px-4 pb-12">
        <h2 className="text-xl font-semibold text-zinc-900">
          FAQ: switching from {tool.name}
        </h2>
        <dl className="mt-6 space-y-4">
          {faqs.map((f) => (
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
        <NewsletterForm source="tool" toolSlug={tool.slug} compact />
      </section>

      {related.length > 0 && (
        <section className="mx-auto max-w-5xl px-4 pb-12">
          <h2 className="text-xl font-semibold text-zinc-900">
            More in {tool.category}
          </h2>
          <p className="mt-2 text-sm text-zinc-500">
            Related comparison pages on AltSwitch — not outbound vendor links.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((t) => (
              <ToolCard key={t.slug} tool={t} />
            ))}
          </div>
          <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-zinc-600">
            {related.map((t) => (
              <li key={`link-${t.slug}`}>
                <Link
                  href={`/alternatives/${t.slug}`}
                  className="text-indigo-600 hover:underline"
                >
                  {t.name} alternatives
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {alsoCompare.length > 0 && (
        <section className="mx-auto max-w-5xl px-4 pb-16">
          <h2 className="text-xl font-semibold text-zinc-900">
            Also compare
          </h2>
          <p className="mt-2 text-sm text-zinc-500">
            Other tools that share alternatives with {tool.name}.
          </p>
          <ul className="mt-4 flex flex-wrap gap-3 text-sm">
            {alsoCompare.map((t) => (
              <li key={t.slug}>
                <Link
                  href={`/alternatives/${t.slug}`}
                  className="rounded-full bg-zinc-100 px-3 py-1.5 text-zinc-800 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  {t.name} alternatives
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
