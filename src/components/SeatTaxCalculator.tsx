"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { affiliateUrl, isSponsoredOutbound } from "@/lib/affiliate";
import {
  CALCULATOR_TOOLS,
  calculatorSharePath,
  defaultInputs,
  estimateCalculator,
  formatUsd,
  type CalculatorInputs,
  type CalculatorToolId,
} from "@/lib/calculator";

function outboundRel(sponsored: boolean): string {
  return sponsored
    ? "sponsored noopener noreferrer"
    : "noopener noreferrer";
}

export default function SeatTaxCalculator({
  initial,
}: {
  initial: CalculatorInputs;
}) {
  const [tool, setTool] = useState<CalculatorToolId>(initial.tool);
  const [seats, setSeats] = useState(initial.seats);
  const [usage, setUsage] = useState(initial.usage);
  const [copied, setCopied] = useState(false);

  const result = useMemo(
    () => estimateCalculator({ tool, seats, usage }),
    [tool, seats, usage],
  );

  const sharePath = calculatorSharePath({ tool, seats, usage });

  useEffect(() => {
    window.history.replaceState(null, "", sharePath);
  }, [sharePath]);
  const savings = result.alternatives
    .map((alt) => result.incumbent.annual - alt.annual)
    .sort((a, b) => b - a)[0];

  function onToolChange(next: CalculatorToolId) {
    const defaults = defaultInputs(next);
    setTool(next);
    setSeats(defaults.seats);
    setUsage(defaults.usage);
    setCopied(false);
  }

  async function copyShareLink() {
    const url = `${window.location.origin}${sharePath}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setCopied(false);
    }
    window.history.replaceState(null, "", sharePath);
  }

  const showSeats = ![
    "mailchimp",
    "typeform",
    "zapier",
  ].includes(tool);
  const showUsage = !["pipedrive", "salesforce", "calendly"].includes(tool);

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="font-medium text-zinc-900">Current tool</span>
            <select
              className="mt-2 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-zinc-900"
              value={tool}
              onChange={(event) =>
                onToolChange(event.target.value as CalculatorToolId)
              }
            >
              {CALCULATOR_TOOLS.map((row) => (
                <option key={row.id} value={row.id}>
                  {row.name} · {row.category}
                </option>
              ))}
            </select>
          </label>
          {showSeats && (
            <label className="block text-sm">
              <span className="font-medium text-zinc-900">
                {result.seatsLabel}
              </span>
              <input
                type="number"
                min={1}
                max={500}
                className="mt-2 w-full rounded-xl border border-zinc-300 px-3 py-2 text-zinc-900"
                value={seats}
                onChange={(event) => setSeats(Number(event.target.value) || 1)}
              />
            </label>
          )}
          {showUsage && (
            <label className="block text-sm sm:col-span-2">
              <span className="font-medium text-zinc-900">
                {result.usageLabel}
              </span>
              <input
                type="number"
                min={0}
                max={1000000}
                className="mt-2 w-full rounded-xl border border-zinc-300 px-3 py-2 text-zinc-900"
                value={usage}
                onChange={(event) => setUsage(Number(event.target.value) || 0)}
              />
              <span className="mt-1 block text-xs text-zinc-500">
                {result.usageHint}
              </span>
            </label>
          )}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={copyShareLink}
            className="inline-flex items-center rounded-full bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
          >
            {copied ? "Link copied" : "Copy shareable link"}
          </button>
          <p className="text-xs text-zinc-500">
            Share URL: <span className="font-mono">{sharePath}</span>
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-zinc-900">
          Annual estimate
        </h2>
        <p className="mt-2 text-sm text-zinc-600">
          Estimated public list pricing (verify current tiers on vendor site).
          These figures are planning math, not a quote.
        </p>
        {typeof savings === "number" && savings > 0 && (
          <p className="mt-3 text-sm font-medium text-emerald-700">
            Largest estimated annual gap vs {result.incumbent.name}:{" "}
            {formatUsd(savings)}.
          </p>
        )}
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <CostCard line={result.incumbent} current />
          {result.alternatives.map((line) => (
            <CostCard key={line.slug} line={line} incumbentAnnual={result.incumbent.annual} />
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5">
        <h2 className="text-base font-semibold text-zinc-900">Assumptions</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-zinc-700">
          <li>{result.incumbent.assumption}</li>
          {result.alternatives.map((line) => (
            <li key={`assume-${line.slug}`}>{line.assumption}</li>
          ))}
          {result.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function CostCard({
  line,
  current,
  incumbentAnnual,
}: {
  line: ReturnType<typeof estimateCalculator>["alternatives"][number];
  current?: boolean;
  incumbentAnnual?: number;
}) {
  const href = affiliateUrl(line.website, undefined, {
    slug: line.slug,
    name: line.name,
  });
  const sponsored = isSponsoredOutbound(line.website, undefined, {
    slug: line.slug,
    name: line.name,
  });
  const delta =
    typeof incumbentAnnual === "number" ? incumbentAnnual - line.annual : 0;

  return (
    <article
      className={`rounded-2xl border p-5 ${
        current
          ? "border-zinc-200 bg-white"
          : "border-indigo-200 bg-indigo-50/40"
      }`}
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
        {current ? "Current tool" : "Wired alternative"}
      </p>
      <h3 className="mt-1 text-lg font-semibold text-zinc-900">{line.name}</h3>
      <p className="mt-3 text-3xl font-bold tracking-tight text-zinc-900">
        {formatUsd(line.annual)}
        <span className="ml-1 text-sm font-medium text-zinc-500">/ year</span>
      </p>
      <p className="mt-2 text-sm text-zinc-600">{line.plan}</p>
      {!current && delta !== 0 && (
        <p
          className={`mt-2 text-sm font-medium ${
            delta > 0 ? "text-emerald-700" : "text-amber-800"
          }`}
        >
          {delta > 0
            ? `${formatUsd(delta)} less than the current estimate`
            : `${formatUsd(Math.abs(delta))} more than the current estimate`}
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-3 text-sm font-medium">
        {line.wired ? (
          <a
            href={href}
            target="_blank"
            rel={outboundRel(sponsored)}
            className="text-indigo-600 hover:text-indigo-500"
          >
            Visit {line.name} →
          </a>
        ) : (
          <a
            href={line.website}
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-700 hover:text-indigo-600"
          >
            Official site →
          </a>
        )}
        {line.vsHref && (
          <Link href={line.vsHref} className="text-indigo-600 hover:underline">
            Head-to-head
          </Link>
        )}
        <Link
          href={line.alternativesHref}
          className="text-indigo-600 hover:underline"
        >
          Alternatives
        </Link>
      </div>
    </article>
  );
}
