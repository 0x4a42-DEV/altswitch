import type { Metadata } from "next";
import Link from "next/link";
import { getAllTools, getFeaturedTools } from "@/lib/data";
import { siteOrigin } from "@/lib/site";
import SearchBox from "@/components/SearchBox";
import ToolCard from "@/components/ToolCard";
import NewsletterForm from "@/components/NewsletterForm";

const siteUrl = siteOrigin();

const title = "AltSwitch — Compare SaaS Alternatives Before You Switch";
const description =
  "AltSwitch shows what you gain and give up before you switch: Pipedrive to Close, Intercom to Gorgias, Calendly to Cal.com, and Mailchimp to beehiiv.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "https://altswitch.xyz/" },
  openGraph: {
    title,
    description,
    url: "https://altswitch.xyz/",
    type: "website",
    siteName: "AltSwitch",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

/** Wired clusters only. Internal pages — no affiliate URLs here. */
const switches: {
  from: string;
  to: string;
  href: string;
  note: string;
}[] = [
  {
    from: "Pipedrive",
    to: "Close",
    href: "/alternatives/pipedrive",
    note: "Outbound sales CRM with calling and email built in.",
  },
  {
    from: "Intercom",
    to: "Gorgias",
    href: "/alternatives/intercom",
    note: "Ecommerce helpdesk for Shopify and DTC brands.",
  },
  {
    from: "Calendly",
    to: "Cal.com",
    href: "/alternatives/calendly",
    note: "Open-source scheduling you can cloud-host or self-host.",
  },
  {
    from: "Mailchimp",
    to: "MailerLite & beehiiv",
    href: "/alternatives/mailchimp",
    note: "Simpler SMB email, or a newsletter platform.",
  },
  {
    from: "Airtable",
    to: "Teable",
    href: "/alternatives/airtable",
    note: "Spreadsheet-database on Postgres, with an open-source path.",
  },
  {
    from: "Zapier",
    to: "Make",
    href: "/alternatives/zapier",
    note: "Visual automation, often priced per operation.",
  },
  {
    from: "Typeform",
    to: "Tally",
    href: "/alternatives/typeform",
    note: "Forms with a generous free tier.",
  },
  {
    from: "Heroku",
    to: "Railway, DigitalOcean & Vultr",
    href: "/alternatives/heroku",
    note: "PaaS and VPS options when dyno pricing climbs.",
  },
];

/**
 * Done-affiliate parent pages, partner switches first.
 * Calendly and Typeform are not `featured` in the catalog, so they are
 * pulled in by slug — otherwise Cal.com and Tally never show here.
 * Declined programs stay in the full directory only.
 */
const featuredLead = [
  "pipedrive",
  "intercom",
  "calendly",
  "mailchimp",
  "salesforce",
  "airtable",
  "zapier",
  "typeform",
  "heroku",
  "zendesk",
];

const plainListingOnly = new Set([
  "hubspot",
  "help-scout",
  "zoho",
  "brevo",
  "uneed",
]);

export default function HomePage() {
  const tools = getAllTools();
  const bySlug = new Map(tools.map((tool) => [tool.slug, tool]));
  const leadSet = new Set(featuredLead);
  const featured = [
    ...featuredLead.flatMap((slug) => {
      const tool = bySlug.get(slug);
      return tool ? [tool] : [];
    }),
    ...getFeaturedTools().filter(
      (tool) => !leadSet.has(tool.slug) && !plainListingOnly.has(tool.slug),
    ),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: "AltSwitch",
        url: siteUrl,
        description,
      },
      {
        "@type": "Organization",
        name: "AltSwitch",
        url: siteUrl,
        email: "hello@altswitch.xyz",
        sameAs: ["https://www.linkedin.com/company/altswitch/"],
      },
    ],
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="border-b border-zinc-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-16 sm:py-20">
          <p className="text-sm font-medium uppercase tracking-wider text-indigo-600">
            SaaS and open-source alternatives
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl">
            Compare SaaS alternatives before you switch.
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-zinc-600">
            We write pricing notes, strengths, and tradeoffs so you can see
            what you gain and what you give up before you switch. Start with
            Pipedrive to Close, Intercom to Gorgias, Calendly to Cal.com, or
            Mailchimp to beehiiv. Some links may earn us a commission.
            Placement stays editorial.
          </p>
          <ul className="mt-6 flex flex-wrap gap-2 text-sm text-zinc-700">
            <li className="rounded-full bg-zinc-100 px-3 py-1">
              {tools.length} tools in the directory
            </li>
            <li className="rounded-full bg-zinc-100 px-3 py-1">
              Open-source options called out
            </li>
            <li className="rounded-full bg-zinc-100 px-3 py-1">
              <a href="mailto:hello@altswitch.xyz" className="hover:text-indigo-600">
                hello@altswitch.xyz
              </a>
            </li>
          </ul>
          <div className="mt-8">
            <SearchBox tools={tools} />
          </div>
        </div>
      </section>

      <section id="tools" className="mx-auto max-w-5xl scroll-mt-20 px-4 py-14">
        <h2 className="text-2xl font-semibold text-zinc-900">Popular switches</h2>
        <p className="mt-1 max-w-2xl text-zinc-600">
          We put Close, Gorgias, Cal.com, and beehiiv on the first cards. Each
          link opens a full comparison with several options and the tradeoffs
          written down.
        </p>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {switches.map((row) => (
            <li key={row.href}>
              <Link
                href={row.href}
                className="group flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-indigo-300 hover:shadow-md"
              >
                <p className="text-sm text-zinc-500">{row.from}</p>
                <p className="mt-1 text-lg font-semibold text-zinc-900 group-hover:text-indigo-600">
                  → {row.to}
                </p>
                <p className="mt-2 flex-1 text-sm text-zinc-600">{row.note}</p>
                <p className="mt-4 text-sm font-medium text-indigo-600">
                  Compare alternatives →
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-14">
        <div>
          <h2 className="text-2xl font-semibold text-zinc-900">
            Featured comparisons
          </h2>
          <p className="mt-1 text-zinc-600">
            Pipedrive, Intercom, Calendly, and Mailchimp come first — those
            pages link Close, Gorgias, Cal.com, and beehiiv. More comparisons
            follow, and the full directory is below.
          </p>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-14">
        <h2 className="text-2xl font-semibold text-zinc-900">Full directory</h2>
        <p className="mt-1 text-zinc-600">
          {tools.length} tools, each with alternatives, pricing notes, and
          tradeoffs.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-16">
        <NewsletterForm source="home" />
      </section>
    </div>
  );
}
