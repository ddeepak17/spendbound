"use client";

import { useState, useEffect } from "react";
import type { PaymentRequestInput } from "@/lib/types";
import {
  DEMO_APPROVED_REQUEST,
  DEMO_APPROVAL_REQUEST,
  DEMO_BLOCKED_REQUEST,
} from "@/lib/demo-data";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Props {
  onEvaluate: (input: PaymentRequestInput) => void;
  disabled?: boolean;
  agentPrefill?: PaymentRequestInput | null;
}

export function PaymentRequestForm({ onEvaluate, disabled, agentPrefill }: Props) {
  const [form, setForm] = useState<PaymentRequestInput>({
    vendorName: "",
    recipientAddress: "",
    amount: "",
    asset: "USDC",
    chain: "Base",
    category: "vendor-services",
    memo: "",
    vendorEmail: undefined,
  });
  const [filledByAgent, setFilledByAgent] = useState(false);

  function set(field: keyof PaymentRequestInput, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFilledByAgent(false);
  }

  function prefill(preset: PaymentRequestInput) {
    setForm({ ...preset, amount: String(preset.amount) });
    setFilledByAgent(false);
  }

  useEffect(() => {
    if (agentPrefill) {
      prefill(agentPrefill);
      setFilledByAgent(true);
    }
  }, [agentPrefill]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <CardTitle>Payment Request</CardTitle>
            {filledByAgent && (
              <Badge variant="secondary" className="text-[10px]">
                Parsed by agent
              </Badge>
            )}
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => prefill(DEMO_APPROVED_REQUEST)}
              className="text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/10"
            >
              Auto-pay · $3
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => prefill(DEMO_APPROVAL_REQUEST)}
              className="text-amber-400 border-amber-500/30 hover:bg-amber-500/10"
            >
              Approval · $10
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => prefill(DEMO_BLOCKED_REQUEST)}
              className="text-red-400 border-red-500/30 hover:bg-red-500/10"
            >
              Blocked · $50
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Vendor name">
              <Input
                value={form.vendorName}
                onChange={(e) => set("vendorName", e.target.value)}
                placeholder="e.g. Acme Design Studio"
              />
            </Field>
            <Field label="Amount (USDC)">
              <Input
                type="number"
                value={form.amount}
                onChange={(e) => set("amount", e.target.value)}
                placeholder="e.g. 3.00"
              />
            </Field>
          </div>

          <Field label="Recipient address">
            <Input
              value={form.recipientAddress ?? ""}
              onChange={(e) => set("recipientAddress", e.target.value)}
              placeholder="0x..."
              className="font-mono text-xs"
            />
          </Field>

          <div className="grid grid-cols-3 gap-4">
            <Field label="Chain">
              <Input
                value={form.chain}
                onChange={(e) => set("chain", e.target.value)}
              />
            </Field>
            <Field label="Asset">
              <Input
                value={form.asset}
                onChange={(e) => set("asset", e.target.value)}
              />
            </Field>
            <Field label="Category">
              <Input
                value={form.category}
                onChange={(e) => set("category", e.target.value)}
              />
            </Field>
          </div>

          <Field label="Memo">
            <Input
              value={form.memo}
              onChange={(e) => set("memo", e.target.value)}
              placeholder="e.g. March retainer for design services"
            />
          </Field>

          <Button
            variant="outline"
            className="mt-2 w-full h-10 text-sm font-medium text-foreground/80 hover:text-foreground border-border hover:bg-accent/50 hover:border-border active:bg-accent/60 shadow-none"
            onClick={() => onEvaluate(form)}
            disabled={
              disabled ||
              !form.vendorName ||
              !form.amount ||
              (!form.recipientAddress?.trim() && !form.vendorEmail?.trim())
            }
          >
            {disabled ? (
              <>
                <Spinner /> Evaluating…
              </>
            ) : (
              "Evaluate Request"
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}

function Spinner() {
  return (
    <svg
      className="h-4 w-4 animate-spin"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
      />
    </svg>
  );
}
