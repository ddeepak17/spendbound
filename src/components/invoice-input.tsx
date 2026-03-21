"use client";

import { Fragment, useState } from "react";
import type { PaymentRequestInput } from "@/lib/types";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const SAMPLE_INVOICES = [
  {
    label: "Try $3 · auto-pay",
    variant: "emerald" as const,
    text: `INVOICE #2024-031
From: Cloudworks Studio
To: SpendBound Treasury
Wallet: 0x8C9989750Ed40b50020b0b0a827b4f87B0714D9b
Amount: 3 USDC
Network: Base
Description: March design retainer — icon set and brand assets
Category: Vendor Services
Due: Immediate`,
  },
  {
    label: "Try $10 · needs approval",
    variant: "amber" as const,
    text: `Hi team,

Cloudworks Studio here. Attached is our Q2 brand refresh proposal.

Payment details:
- Amount: 10 USDC
- Pay to: 0x8C9989750Ed40b50020b0b0a827b4f87B0714D9b (our Base wallet)
- For: Q2 brand refresh — expanded design system and component library
- Category: vendor-services

Please process at your earliest convenience.

Best,
Cloudworks Studio`,
  },
  {
    label: "Try $50 · blocked",
    variant: "red" as const,
    text: `INVOICE
Cloudworks Studio
Annual Design Package — Full rebrand, design system overhaul, and ongoing support

Recipient: 0x8C9989750Ed40b50020b0b0a827b4f87B0714D9b
Chain: Base
Token: USDC
Total: 50 USDC

Terms: Net 0 — immediate payment requested
Category: vendor-services`,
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
  evaluating: "Evaluating against treasury policy…",
  submitting: "Submitting payment to Locus…",
} as const;

interface Props {
  onProcess: (text: string) => Promise<void>;
  disabled?: boolean;
  stage?: "idle" | "parsing" | "evaluating" | "submitting";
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
  { key: "parsing", label: "Parse" },
  { key: "evaluating", label: "Evaluate" },
  { key: "submitting", label: "Execute" },
] as const;

function AgentPipeline({ stage }: { stage: string }) {
  const activeIdx = PIPELINE_STEPS.findIndex((s) => s.key === stage);

  return (
    <div className="flex items-center h-12 rounded-lg border bg-muted/30 px-3 sm:px-5 animate-fade-in">
      {PIPELINE_STEPS.map((step, i) => {
        const isComplete = i < activeIdx;
        const isActive = i === activeIdx;

        return (
          <Fragment key={step.key}>
            {i > 0 && (
              <div className="flex-1 mx-2 sm:mx-3">
                <div
                  className={`h-px transition-all duration-700 ${
                    i <= activeIdx ? "bg-emerald-400/70" : "bg-border"
                  }`}
                />
              </div>
            )}
            <div className="flex items-center gap-1.5 shrink-0">
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold transition-all duration-300 ${
                  isComplete
                    ? "bg-emerald-100 text-emerald-600"
                    : isActive
                      ? "bg-foreground text-primary-foreground step-active"
                      : "bg-muted text-muted-foreground/40"
                }`}
              >
                {isComplete ? (
                  <CheckIcon />
                ) : (
                  <span className="text-[10px]">{i + 1}</span>
                )}
              </span>
              <span
                className={`text-xs transition-colors duration-300 ${
                  isComplete
                    ? "text-emerald-600 font-medium"
                    : isActive
                      ? "text-foreground font-medium"
                      : "text-muted-foreground/40"
                }`}
              >
                {step.label}
              </span>
            </div>
          </Fragment>
        );
      })}
    </div>
  );
}

function CheckIcon() {
  return (
    <svg
      className="h-3 w-3"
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
