"use client";

import { Fragment, useState } from "react";
import type { PaymentRequestInput } from "@/lib/types";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const SAMPLE_INVOICES = [
  {
    label: "Try $0.50 · auto-pay",
    variant: "emerald" as const,
    text: `INVOICE #2024-031
From: Cloudworks Studio (billing@cloudworks.studio)
To: SpendBound Treasury
Wallet: 0x8C9989750Ed40b50020b0b0a827b4f87B0714D9b
Amount: 0.50 USDC
Network: Base
Description: March design retainer — icon set and brand assets
Category: Vendor Services
Due: Immediate`,
  },
  {
    label: "Try $2 · needs approval",
    variant: "amber" as const,
    text: `Hi team,

Cloudworks Studio here. Attached is our Q2 brand refresh proposal.

Payment details:
- Amount: 2 USDC
- Pay to: 0x8C9989750Ed40b50020b0b0a827b4f87B0714D9b (our Base wallet)
- For: Q2 brand refresh — expanded design system and component library
- Category: vendor-services

Please process at your earliest convenience.

Best,
Cloudworks Studio
billing@cloudworks.studio`,
  },
  {
    label: "Try $10 · blocked",
    variant: "red" as const,
    text: `INVOICE
Cloudworks Studio
Annual Design Package — Full rebrand, design system overhaul, and ongoing support

Recipient: 0x8C9989750Ed40b50020b0b0a827b4f87B0714D9b
Chain: Base
Token: USDC
Total: 10 USDC

Terms: Net 0 — immediate payment requested
Category: vendor-services
Contact: billing@cloudworks.studio`,
  },
];

const VARIANT_CLASSES = {
  emerald: "text-emerald-700 border-emerald-200 hover:bg-emerald-50",
  amber: "text-amber-700 border-amber-200 hover:bg-amber-50",
  red: "text-red-700 border-red-200 hover:bg-red-50",
};

const STAGE_TEXT = {
  idle: "Process with Agent",
  parsing: "Parsing invoice via Locus AI…",
  verifying: "Verifying vendor via Locus…",
  evaluating: "Evaluating against treasury policy…",
  submitting: "Submitting payment to Locus…",
  notifying: "Notifying vendor…",
} as const;

interface Props {
  onProcess: (text: string) => Promise<void>;
  disabled?: boolean;
  stage?: "idle" | "parsing" | "verifying" | "evaluating" | "submitting" | "notifying";
}

export function InvoiceInput({ onProcess, disabled, stage = "idle" }: Props) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleProcess() {
    if (!text.trim()) return;
    setLoading(true);
    setError(null);

    try {
      await onProcess(text);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to process invoice"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="overflow-hidden border-primary/15 shadow-[0_1px_4px_0_rgb(0_0_0/0.06),0_2px_6px_-1px_rgb(0_0_0/0.06)]">
      <div className="h-[2px] bg-gradient-to-r from-foreground/20 via-foreground/8 to-foreground/20" />
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Agent</CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              One click — the agent parses, evaluates, and executes
            </p>
          </div>
          <Badge variant="secondary" className="text-[10px] shrink-0">
            Locus AI
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex gap-2 flex-wrap">
            {SAMPLE_INVOICES.map((sample) => (
              <button
                key={sample.label}
                onClick={() => setText(sample.text)}
                className={`text-sm px-3 py-1.5 rounded-lg border font-medium transition-colors ${VARIANT_CLASSES[sample.variant]}`}
              >
                {sample.label}
              </button>
            ))}
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste invoice text, an email, or describe the payment…"
            rows={5}
            className="w-full rounded-lg border border-input bg-muted/40 px-3 py-2.5 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 resize-none"
          />

          {error && (
            <p className="text-xs text-red-600">
              {error} — fill in the form manually below.
            </p>
          )}

          {loading ? (
            <AgentPipeline stage={stage} />
          ) : (
            <Button
              onClick={handleProcess}
              disabled={disabled || !text.trim()}
              className="btn-agent w-full h-12 text-[15px]"
            >
              {STAGE_TEXT.idle}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

const PIPELINE_STEPS = [
  { key: "parsing", label: "Parse", icon: "⚡" },
  { key: "verifying", label: "Verify", icon: "🔍" },
  { key: "evaluating", label: "Evaluate", icon: "⚖️" },
  { key: "submitting", label: "Execute", icon: "→" },
  { key: "notifying", label: "Notify", icon: "✉" },
] as const;

function AgentPipeline({ stage }: { stage: string }) {
  const activeIdx = PIPELINE_STEPS.findIndex((s) => s.key === stage);

  return (
    <div className="rounded-xl border bg-card p-4 sm:p-5 animate-fade-in shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Agent Pipeline
        </span>
        <span className="text-[10px] font-mono text-emerald-600 flex items-center gap-1.5">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
          </span>
          Processing
        </span>
      </div>

      <div className="flex items-start">
        {PIPELINE_STEPS.map((step, i) => {
          const isComplete = i < activeIdx;
          const isActive = i === activeIdx;

          return (
            <Fragment key={step.key}>
              {i > 0 && (
                <div className="flex-1 mt-3.5 mx-1">
                  <div className="h-[2px] bg-border/60 rounded-full relative overflow-hidden">
                    {i <= activeIdx && (
                      <div className="absolute inset-y-0 left-0 bg-emerald-400 rounded-full connector-fill" />
                    )}
                  </div>
                </div>
              )}
              <div className="flex flex-col items-center shrink-0 min-w-[52px]">
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-all duration-300 ${
                    isComplete
                      ? "bg-emerald-500 text-white step-complete-dot"
                      : isActive
                        ? "bg-foreground text-primary-foreground step-active ring-2 ring-emerald-400/30 ring-offset-2 ring-offset-card"
                        : "bg-muted text-muted-foreground/30 border border-border/50"
                  }`}
                >
                  {isComplete ? (
                    <CheckIcon />
                  ) : (
                    <span className="text-[10px]">{i + 1}</span>
                  )}
                </div>
                <span
                  className={`text-[11px] mt-1.5 font-medium transition-colors duration-300 ${
                    isComplete
                      ? "text-emerald-600"
                      : isActive
                        ? "text-foreground"
                        : "text-muted-foreground/30"
                  }`}
                >
                  {step.label}
                </span>
              </div>
            </Fragment>
          );
        })}
      </div>

      {activeIdx >= 0 && (
        <div className="mt-3 pt-3 border-t border-dashed border-border/50 step-enter">
          <p className="text-xs text-muted-foreground">
            {STAGE_TEXT[stage as keyof typeof STAGE_TEXT] || "Processing…"}
          </p>
        </div>
      )}
    </div>
  );
}

function CheckIcon() {
  return (
    <svg
      className="h-3.5 w-3.5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={3}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5 13l4 4L19 7"
      />
    </svg>
  );
}
