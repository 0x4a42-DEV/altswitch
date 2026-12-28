export type CalculatorToolId =
  | "freshdesk"
  | "zendesk"
  | "pipedrive"
  | "salesforce"
  | "mailchimp"
  | "typeform"
  | "calendly"
  | "airtable"
  | "zapier"
  | "heroku";

export type CalculatorInputs = {
  tool: CalculatorToolId;
  seats: number;
  usage: number;
};

export type CostLine = {
  slug: string;
  name: string;
  website: string;
  annual: number;
  plan: string;
  assumption: string;
  wired: boolean;
  vsHref?: string;
  alternativesHref: string;
};

export type CalculatorResult = {
  tool: CalculatorToolId;
  toolName: string;
  category: string;
  seatsLabel: string;
  usageLabel: string;
  usageHint: string;
  defaultSeats: number;
  defaultUsage: number;
  incumbent: CostLine;
  alternatives: CostLine[];
  notes: string[];
};

export const CALCULATOR_TOOLS: {
  id: CalculatorToolId;
  name: string;
  category: string;
}[] = [
  { id: "freshdesk", name: "Freshdesk", category: "Support" },
  { id: "zendesk", name: "Zendesk", category: "Support" },
  { id: "pipedrive", name: "Pipedrive", category: "CRM" },
  { id: "salesforce", name: "Salesforce", category: "CRM" },
  { id: "mailchimp", name: "Mailchimp", category: "Email Marketing" },
  { id: "typeform", name: "Typeform", category: "Forms" },
  { id: "calendly", name: "Calendly", category: "Scheduling" },
  { id: "airtable", name: "Airtable", category: "Databases" },
  { id: "zapier", name: "Zapier", category: "Automation" },
  { id: "heroku", name: "Heroku", category: "Hosting" },
];

const TOOL_IDS = new Set<string>(CALCULATOR_TOOLS.map((row) => row.id));

export function isCalculatorToolId(value: string): value is CalculatorToolId {
  return TOOL_IDS.has(value);
}

function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function parseCalculatorSearchParams(params: {
  tool?: string | string[];
  seats?: string | string[];
  usage?: string | string[];
}): CalculatorInputs {
  const rawTool = Array.isArray(params.tool) ? params.tool[0] : params.tool;
  const tool = rawTool && isCalculatorToolId(rawTool) ? rawTool : "freshdesk";
  const defaults = defaultInputs(tool);
  const rawSeats = Array.isArray(params.seats) ? params.seats[0] : params.seats;
  const rawUsage = Array.isArray(params.usage) ? params.usage[0] : params.usage;
  return {
    tool,
    seats: clampInt(Number(rawSeats ?? defaults.seats), 1, 500),
    usage: clampInt(Number(rawUsage ?? defaults.usage), 0, 1_000_000),
  };
}

export function defaultInputs(tool: CalculatorToolId): {
  seats: number;
  usage: number;
} {
  switch (tool) {
    case "freshdesk":
    case "zendesk":
      return { seats: 5, usage: 400 };
    case "pipedrive":
    case "salesforce":
      return { seats: 5, usage: 0 };
    case "mailchimp":
      return { seats: 1, usage: 2500 };
    case "typeform":
      return { seats: 1, usage: 500 };
    case "calendly":
      return { seats: 5, usage: 0 };
    case "airtable":
      return { seats: 8, usage: 20000 };
    case "zapier":
      return { seats: 1, usage: 2000 };
    case "heroku":
      return { seats: 2, usage: 1 };
  }
}

function money(n: number): number {
  return Math.round(n * 100) / 100;
}

function annualFromMonthly(monthly: number): number {
  return money(monthly * 12);
}

function gorgiasMonthly(tickets: number): { monthly: number; plan: string } {
  if (tickets <= 50) return { monthly: 10, plan: "Starter, 50 tickets" };
  if (tickets <= 300) return { monthly: 60, plan: "Basic, 300 tickets" };
  if (tickets <= 2000) return { monthly: 360, plan: "Pro, 2,000 tickets" };
  if (tickets <= 5000) return { monthly: 900, plan: "Advanced, 5,000 tickets" };
  return {
    monthly: 900 + Math.ceil((tickets - 5000) / 100) * 36,
    plan: "Advanced plus extra-ticket estimate",
  };
}

function makeMonthly(credits: number): { monthly: number; plan: string } {
  if (credits <= 1000) return { monthly: 0, plan: "Free, 1,000 credits" };
  const packs = Math.max(1, Math.ceil(credits / 10000));
  return {
    monthly: packs * 12,
    plan: `Core estimate, ${packs * 10000} credits`,
  };
}

function zapierMonthly(tasks: number): { monthly: number; plan: string } {
  if (tasks <= 100) return { monthly: 0, plan: "Free, 100 tasks" };
  if (tasks <= 750) return { monthly: 19.99, plan: "Professional, 750 tasks" };
  if (tasks <= 2000) return { monthly: 69, plan: "Team, 2,000 tasks" };
  return {
    monthly: 69 + Math.ceil((tasks - 2000) / 750) * 19.99,
    plan: "Team plus extra-task estimate",
  };
}

function mailerLiteMonthly(contacts: number): { monthly: number; plan: string } {
  if (contacts <= 250) return { monthly: 0, plan: "Free, 250 subscribers" };
  if (contacts <= 2500) return { monthly: 12, plan: "Comfort starting price" };
  return { monthly: 25, plan: "Power starting price" };
}

function beehiivMonthly(contacts: number): { monthly: number; plan: string } {
  if (contacts <= 2500) return { monthly: 0, plan: "Free, 2,500 subscribers" };
  return { monthly: 49, plan: "Lite starting price at 1,000-sub list notes" };
}

function mailchimpMonthly(contacts: number): { monthly: number; plan: string } {
  if (contacts <= 250) return { monthly: 0, plan: "Free, 250 contacts" };
  return { monthly: 13, plan: "Essentials starting price" };
}

function typeformMonthly(responses: number): { monthly: number; plan: string } {
  if (responses <= 100) return { monthly: 28, plan: "Basic, 100 responses" };
  if (responses <= 1000) return { monthly: 56, plan: "Plus, 1,000 responses" };
  if (responses <= 10000) return { monthly: 91, plan: "Business, 10,000 responses" };
  return { monthly: 119, plan: "Talent / higher tier starting annual price" };
}

function closeMonthly(seats: number, dialer: boolean): { monthly: number; plan: string } {
  if (seats <= 1) return { monthly: 9, plan: "Solo, annual" };
  if (dialer) return { monthly: seats * 99, plan: "Growth, annual, power dialer" };
  return { monthly: seats * 35, plan: "Essentials, annual" };
}

export function estimateCalculator(inputs: CalculatorInputs): CalculatorResult {
  const seats = clampInt(inputs.seats, 1, 500);
  const usage = clampInt(inputs.usage, 0, 1_000_000);
  const tool = inputs.tool;

  const shared = {
    tool,
    toolName: CALCULATOR_TOOLS.find((row) => row.id === tool)?.name ?? tool,
  };

  if (tool === "freshdesk" || tool === "zendesk") {
    const incumbentMonthly =
      tool === "freshdesk" ? seats * 19 : seats * 19;
    const incumbentPlan =
      tool === "freshdesk"
        ? "Growth, $19/agent/mo billed annually"
        : "Support Team, $19/agent/mo paid yearly";
    const gorgias = gorgiasMonthly(usage);
    return {
      ...shared,
      category: "Support",
      seatsLabel: "Agents",
      usageLabel: "Billable tickets / month",
      usageHint: "Gorgias bills by ticket volume, not seats. Model a peak month.",
      defaultSeats: 5,
      defaultUsage: 400,
      incumbent: {
        slug: tool,
        name: shared.toolName,
        website:
          tool === "freshdesk"
            ? "https://www.freshworks.com/freshdesk/"
            : "https://www.zendesk.com",
        annual: annualFromMonthly(incumbentMonthly),
        plan: incumbentPlan,
        assumption:
          tool === "freshdesk"
            ? "Freshdesk Growth at $19/agent/mo billed annually, from Freshdesk’s public pricing page and our catalog notes. Pro and Enterprise are higher."
            : "Zendesk Support Team at $19/agent/mo paid yearly, from Zendesk’s public pricing page. Suite Team is $55.",
        wired: false,
        alternativesHref: `/alternatives/${tool}`,
        vsHref:
          tool === "freshdesk" ? "/vs/gorgias-vs-freshdesk" : "/vs/gorgias-vs-zendesk",
      },
      alternatives: [
        {
          slug: "gorgias",
          name: "Gorgias",
          website: "https://www.gorgias.com",
          annual: annualFromMonthly(gorgias.monthly),
          plan: gorgias.plan,
          assumption:
            "Gorgias helpdesk list prices from Gorgias’s public plan notes: Starter $10 / 50 tickets, Basic $60 / 300, Pro $360 / 2,000, Advanced $900 / 5,000. Monthly billing. AI Agent is extra.",
          wired: true,
          alternativesHref: `/alternatives/${tool}`,
          vsHref:
            tool === "freshdesk"
              ? "/vs/gorgias-vs-freshdesk"
              : "/vs/gorgias-vs-zendesk",
        },
      ],
      notes: [
        "Gorgias is an ecommerce desk. A B2B SaaS queue is a poor Gorgias fit even if the ticket math looks cheaper.",
        "Per-agent desks grow with headcount. Ticket desks grow with volume.",
      ],
    };
  }

  if (tool === "pipedrive" || tool === "salesforce") {
    const incumbentMonthly = tool === "pipedrive" ? seats * 14 : seats * 25;
    const close = closeMonthly(seats, seats >= 3);
    return {
      ...shared,
      category: "CRM",
      seatsLabel: "Sales seats",
      usageLabel: "Unused for this CRM estimate",
      usageHint: "Close calling minutes are extra (about $0.02/min) and are not in this seat estimate.",
      defaultSeats: 5,
      defaultUsage: 0,
      incumbent: {
        slug: tool,
        name: shared.toolName,
        website:
          tool === "pipedrive"
            ? "https://www.pipedrive.com"
            : "https://www.salesforce.com",
        annual: annualFromMonthly(incumbentMonthly),
        plan:
          tool === "pipedrive"
            ? "Lite, $14/seat/mo billed annually"
            : "Starter Suite, $25/user/mo",
        assumption:
          tool === "pipedrive"
            ? "Pipedrive Lite at $14/seat/mo billed annually, from Pipedrive’s public pricing page. Growth is $39."
            : "Salesforce Starter Suite at $25/user/mo, from Salesforce Sales pricing. Pro Suite is $100.",
        wired: false,
        alternativesHref: `/alternatives/${tool}`,
        vsHref:
          tool === "pipedrive" ? "/vs/close-vs-pipedrive" : "/vs/close-vs-salesforce",
      },
      alternatives: [
        {
          slug: "close",
          name: "Close",
          website: "https://www.close.com",
          annual: annualFromMonthly(close.monthly),
          plan: close.plan,
          assumption:
            "Close annual list prices: Solo $9 (1 user), Essentials $35/user, Growth $99/user when the estimate assumes a power dialer for teams of 3+.",
          wired: true,
          alternativesHref: `/alternatives/${tool}`,
          vsHref:
            tool === "pipedrive"
              ? "/vs/close-vs-pipedrive"
              : "/vs/close-vs-salesforce",
        },
      ],
      notes: [
        "Close has no free plan. Workflows and the power dialer start on Growth.",
        "HubSpot and Zoho are declined programs and are not shown as recommendations.",
      ],
    };
  }

  if (tool === "mailchimp") {
    const mailchimp = mailchimpMonthly(usage);
    const mailerlite = mailerLiteMonthly(usage);
    const beehiiv = beehiivMonthly(usage);
    return {
      ...shared,
      category: "Email Marketing",
      seatsLabel: "Unused for this email estimate",
      usageLabel: "Contacts / subscribers",
      usageHint: "Mailchimp bills by contacts stored. MailerLite and beehiiv bill by subscribers.",
      defaultSeats: 1,
      defaultUsage: 2500,
      incumbent: {
        slug: "mailchimp",
        name: "Mailchimp",
        website: "https://mailchimp.com",
        annual: annualFromMonthly(mailchimp.monthly),
        plan: mailchimp.plan,
        assumption:
          "Mailchimp Free up to 250 contacts. Essentials starts at $13/mo on Mailchimp’s public pricing page. Larger lists cost more than this starting price.",
        wired: false,
        alternativesHref: "/alternatives/mailchimp",
        vsHref: "/vs/mailerlite-vs-mailchimp",
      },
      alternatives: [
        {
          slug: "mailerlite",
          name: "MailerLite",
          website: "https://www.mailerlite.com",
          annual: annualFromMonthly(mailerlite.monthly),
          plan: mailerlite.plan,
          assumption:
            "MailerLite Free for 250 subscribers. Comfort from $12/mo, Power from $25/mo. List size drives later jumps.",
          wired: true,
          alternativesHref: "/alternatives/mailchimp",
          vsHref: "/vs/mailerlite-vs-mailchimp",
        },
        {
          slug: "beehiiv",
          name: "beehiiv",
          website: "https://www.beehiiv.com",
          annual: annualFromMonthly(beehiiv.monthly),
          plan: beehiiv.plan,
          assumption:
            "beehiiv Free up to 2,500 subscribers. Lite from $49/mo annual. Paid subscriptions need Lite. Newsletter-first.",
          wired: true,
          alternativesHref: "/alternatives/mailchimp",
          vsHref: "/vs/beehiiv-vs-mailchimp",
        },
      ],
      notes: [
        "MailerLite’s starting paid price is not the price of a large list. Confirm the subscriber tier.",
        "beehiiv Lite at $49/mo is the starting annual price at 1,000 subscribers on our notes.",
      ],
    };
  }

  if (tool === "typeform") {
    const typeform = typeformMonthly(usage);
    return {
      ...shared,
      category: "Forms",
      seatsLabel: "Unused for this forms estimate",
      usageLabel: "Responses / month",
      usageHint: "Typeform plans include a monthly response cap. Tally’s free plan lists unlimited submissions within fair use.",
      defaultSeats: 1,
      defaultUsage: 500,
      incumbent: {
        slug: "typeform",
        name: "Typeform",
        website: "https://www.typeform.com",
        annual: annualFromMonthly(typeform.monthly),
        plan: typeform.plan,
        assumption:
          "Typeform annual list prices from typeform.com: Basic $28/mo (100 responses), Plus $56/mo (1,000), Business $91/mo (10,000).",
        wired: false,
        alternativesHref: "/alternatives/typeform",
        vsHref: "/vs/tally-vs-typeform",
      },
      alternatives: [
        {
          slug: "tally",
          name: "Tally",
          website: "https://tally.so",
          annual: 0,
          plan: "Free, unlimited submissions within fair use",
          assumption:
            "Tally Free is $0 with unlimited forms and submissions within fair use. Pro is for branding removal, custom domains, and team workspaces (catalog notes €20/mo).",
          wired: true,
          alternativesHref: "/alternatives/typeform",
          vsHref: "/vs/tally-vs-typeform",
        },
      ],
      notes: [
        "If you need Tally branding removed, add Pro. This estimate uses Free.",
        "Typeform’s conversational UX is the reason some teams stay even when Tally is cheaper.",
      ],
    };
  }

  if (tool === "calendly") {
    const calendlyMonthly = seats <= 1 ? 10 : seats * 16;
    const calMonthly = seats <= 1 ? 0 : seats * 12;
    return {
      ...shared,
      category: "Scheduling",
      seatsLabel: "Hosts / seats",
      usageLabel: "Unused for this scheduling estimate",
      usageHint: "Calendly and Cal.com paid team plans bill per host seat.",
      defaultSeats: 5,
      defaultUsage: 0,
      incumbent: {
        slug: "calendly",
        name: "Calendly",
        website: "https://calendly.com",
        annual: annualFromMonthly(calendlyMonthly),
        plan: seats <= 1 ? "Standard, $10/seat/mo yearly" : "Teams, $16/seat/mo yearly",
        assumption:
          "Calendly Standard $10/seat/mo and Teams $16/seat/mo on yearly billing, from calendly.com/pricing.",
        wired: false,
        alternativesHref: "/alternatives/calendly",
        vsHref: "/vs/cal-com-vs-calendly",
      },
      alternatives: [
        {
          slug: "cal-com",
          name: "Cal.com",
          website: "https://cal.com",
          annual: annualFromMonthly(calMonthly),
          plan: seats <= 1 ? "Free individual plan" : "Teams, $12/user/mo annual",
          assumption:
            "Cal.com Free for 1 user. Teams $12/user/mo yearly for round-robin and team scheduling.",
          wired: true,
          alternativesHref: "/alternatives/calendly",
          vsHref: "/vs/cal-com-vs-calendly",
        },
      ],
      notes: [
        "Self-hosting Cal.com is free software plus a server. This estimate uses Cal.com Cloud.",
      ],
    };
  }

  if (tool === "airtable") {
    const airtableMonthly = seats * 20;
    const teableMonthly = usage <= 1000 ? 0 : seats * 13.33;
    return {
      ...shared,
      category: "Databases",
      seatsLabel: "Editor seats",
      usageLabel: "Records",
      usageHint: "Teable Cloud Free is capped around 1,000 rows. Airtable Team is $20/user/mo billed annually.",
      defaultSeats: 8,
      defaultUsage: 20000,
      incumbent: {
        slug: "airtable",
        name: "Airtable",
        website: "https://www.airtable.com",
        annual: annualFromMonthly(airtableMonthly),
        plan: "Team, $20/user/mo billed annually",
        assumption:
          "Airtable Team at $20/user/month billed annually, from Airtable’s public pricing FAQ. Business is $45.",
        wired: false,
        alternativesHref: "/alternatives/airtable",
        vsHref: "/vs/teable-vs-airtable",
      },
      alternatives: [
        {
          slug: "teable",
          name: "Teable",
          website: "https://teable.io",
          annual: annualFromMonthly(teableMonthly),
          plan: usage <= 1000 ? "Cloud Free" : "Pro, $13.33/seat/mo yearly",
          assumption:
            "Teable Cloud Free $0 with 1,000 rows. Pro $13.33/seat/mo billed yearly on teable.ai/pricing.",
          wired: true,
          alternativesHref: "/alternatives/airtable",
          vsHref: "/vs/teable-vs-airtable",
        },
      ],
      notes: [
        "NocoDB is a plain open-source listing, not a wired recommendation on this calculator.",
        "Self-hosting Teable is free software plus a server.",
      ],
    };
  }

  if (tool === "zapier") {
    const zapier = zapierMonthly(usage);
    const make = makeMonthly(usage);
    return {
      ...shared,
      category: "Automation",
      seatsLabel: "Unused for this automation estimate",
      usageLabel: "Tasks or credits / month",
      usageHint: "This estimate treats one Zapier task as roughly one Make credit. Real scenarios can use more credits per run.",
      defaultSeats: 1,
      defaultUsage: 2000,
      incumbent: {
        slug: "zapier",
        name: "Zapier",
        website: "https://zapier.com",
        annual: annualFromMonthly(zapier.monthly),
        plan: zapier.plan,
        assumption:
          "Zapier Free 100 tasks, Professional from $19.99/mo annual (750 tasks), Team from $69/mo annual (2,000 tasks), from zapier.com/pricing.",
        wired: false,
        alternativesHref: "/alternatives/zapier",
        vsHref: "/vs/make-vs-zapier",
      },
      alternatives: [
        {
          slug: "make",
          name: "Make",
          website: "https://www.make.com",
          annual: annualFromMonthly(make.monthly),
          plan: make.plan,
          assumption:
            "Make Free 1,000 credits. Core listed at $12/mo for 10,000 credits on Make’s pricing page with annual savings shown. Confirm the credit tier you need.",
          wired: true,
          alternativesHref: "/alternatives/zapier",
          vsHref: "/vs/make-vs-zapier",
        },
      ],
      notes: [
        "n8n is a declined program and is not shown as a calculator recommendation.",
        "Make credits and Zapier tasks are not identical units. Treat this as a planning estimate.",
      ],
    };
  }

  const herokuMonthly = seats * 25;
  return {
    ...shared,
    category: "Hosting",
    seatsLabel: "Always-on dynos / instances",
    usageLabel: "Managed databases",
    usageHint: "Heroku estimate uses Standard-1X dynos at $25/mo. Databases are extra and not fully modeled.",
    defaultSeats: 2,
    defaultUsage: 1,
    incumbent: {
      slug: "heroku",
      name: "Heroku",
      website: "https://www.heroku.com",
      annual: annualFromMonthly(herokuMonthly + usage * 9),
      plan: "Standard-1X dynos at $25/mo, plus Essential-1 Postgres at $9 if selected",
      assumption:
        "Heroku Standard-1X at $25/mo and Essential-1 Postgres at $9/mo, from heroku.com/pricing.",
      wired: false,
      alternativesHref: "/alternatives/heroku",
      vsHref: "/vs/railway-vs-heroku",
    },
    alternatives: [
      {
        slug: "railway",
        name: "Railway",
        website: "https://railway.com",
        annual: annualFromMonthly(Math.max(5, seats * 5)),
        plan: "Hobby minimum, usage-based",
        assumption:
          "Railway Hobby is a $5 monthly minimum including $5 usage. Real usage can exceed this. Catalog notes also list Pro at $20/workspace.",
        wired: true,
        alternativesHref: "/alternatives/heroku",
        vsHref: "/vs/railway-vs-heroku",
      },
      {
        slug: "digitalocean",
        name: "DigitalOcean",
        website: "https://www.digitalocean.com/products/app-platform",
        annual: annualFromMonthly(seats * 5 + usage * 7),
        plan: "App Platform containers from $5/mo",
        assumption:
          "DigitalOcean App Platform containers from $5/mo. Development databases $7/mo. Confirm instance size on digitalocean.com.",
        wired: true,
        alternativesHref: "/alternatives/heroku",
        vsHref: "/vs/railway-vs-digitalocean",
      },
      {
        slug: "vultr",
        name: "Vultr",
        website: "https://www.vultr.com",
        annual: annualFromMonthly(seats * 5 + usage * 15),
        plan: "Cloud Compute from $5/mo",
        assumption:
          "Vultr Cloud Compute from $5/mo (1 vCPU / 1 GB) on our catalog notes. Managed databases from $15/mo. You run the server.",
        wired: true,
        alternativesHref: "/alternatives/heroku",
        vsHref: "/vs/digitalocean-vs-vultr",
      },
    ],
    notes: [
      "Railway’s real bill is usage, not a fixed dyno. Set limits for spikes.",
      "Vultr is a VPS, not a git-push PaaS.",
    ],
  };
}

export function calculatorSharePath(inputs: CalculatorInputs): string {
  const params = new URLSearchParams({ tool: inputs.tool });
  const usesSeats = !["mailchimp", "typeform", "zapier"].includes(inputs.tool);
  const usesUsage = !["pipedrive", "salesforce", "calendly"].includes(
    inputs.tool,
  );
  if (usesSeats) params.set("seats", String(inputs.seats));
  if (usesUsage) params.set("usage", String(inputs.usage));
  return `/calculator?${params.toString()}`;
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}
