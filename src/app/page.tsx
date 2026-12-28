import type { Metadata } from "next";
import Link from "next/link";
import { getAllTools } from "@/lib/data";
import { siteOrigin } from "@/lib/site";
import SearchBox from "@/components/SearchBox";
import ToolCard from "@/components/ToolCard";
import NewsletterForm from "@/components/NewsletterForm";
import { getAllVsComparisons } from "@/lib/vs";

const siteUrl = siteOrigin();

const title = "AltSwitch — Find Cheaper Software Alternatives";
const description =
  "Find cheaper or open-source alternatives to overpriced business software, with honest pricing notes and trade-offs.";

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

/** Starter links under search. Internal pages only — no affiliate URLs here. */
const starterLinks: { href: string; label: string }[] = [
  { href: "/alternatives/freshdesk", label: "Freshdesk alternatives" },
  { href: "/alternatives/mailchimp", label: "Mailchimp alternatives" },
  { href: "/alternatives/pipedrive", label: "Pipedrive alternatives" },
  { href: "/alternatives/typeform", label: "Typeform alternatives" },
];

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

export default function HomePage() {
  const tools = getAllTools();
  const headToHead = getAllVsComparisons();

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
        <div className="mx-auto max-w-5xl px-4 py-8 sm:py-16">
          <p className="text-sm font-medium uppercase tracking-wider text-indigo-600">
            Cheaper and open-source alternatives
          </p>
          <h1 className="mt-2 max-w-3xl text-3xl font-bold tracking-tight text-zinc-900 sm:mt-3 sm:text-5xl">
            Compare alternatives before you switch.
          </h1>
          <p className="mt-3 max-w-2xl text-base text-zinc-600 sm:mt-4 sm:text-lg">
            We help you find cheaper or open-source alternatives to overpriced
            business software, with honest pricing notes and trade-offs.
          </p>
          <div className="mt-5 sm:mt-8">
            <SearchBox tools={tools} />
          </div>
          <ul className="mt-4 flex flex-wrap gap-2">
            {starterLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex min-h-11 items-center rounded-full border border-zinc-300 bg-white px-3.5 py-2 text-sm font-medium text-zinc-800 hover:border-indigo-300 hover:text-indigo-700"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/calculator"
                className="inline-flex min-h-11 items-center rounded-full bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-indigo-500"
              >
                Savings calculator
              </Link>
            </li>
          </ul>
          <p className="mt-3 text-sm text-zinc-600">
            <Link href="/vs" className="font-medium text-indigo-600 hover:underline">
              Compare head-to-head
            </Link>
          </p>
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
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-5 sm:flex sm:items-center sm:justify-between sm:gap-6">
          <div>
            <h2 className="text-xl font-semibold text-zinc-900">
              Savings calculator
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-zinc-600">
              Plug in seats, contacts, tickets, or tasks. See an annual list-price
              estimate against alternatives we cover, then share the URL.
            </p>
          </div>
          <Link
            href="/calculator"
            className="mt-4 inline-flex rounded-full bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 sm:mt-0"
          >
            Open calculator →
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-14">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold text-zinc-900">
              Head-to-head
            </h2>
            <p className="mt-1 max-w-2xl text-zinc-600">
              Focused partner vs incumbent pages. Each one links back to the
              full alternatives shortlist.
            </p>
          </div>
          <Link
            href="/vs"
            className="text-sm font-medium text-indigo-600 hover:underline"
          >
            All comparisons →
          </Link>
        </div>
        <ul className="mt-6 flex flex-wrap gap-2 text-sm">
          {headToHead.map((row) => (
            <li key={row.slug}>
              <Link
                href={`/vs/${row.slug}`}
                className="inline-flex rounded-full bg-zinc-100 px-3 py-1.5 text-zinc-800 hover:bg-indigo-50 hover:text-indigo-700"
              >
                {row.partner.name} vs {row.incumbent.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-14">
        <h2 className="text-2xl font-semibold text-zinc-900">Directory</h2>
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
