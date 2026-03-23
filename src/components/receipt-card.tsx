"use client";

import { useState, useCallback } from "react";
import type { ExecutionReceipt } from "@/lib/types";
import { formatUsdc, truncateAddress } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const BASESCAN_TX = "https://basescan.org/tx/";

function statusVariant(
  status: string | null | undefined
): "success" | "warning" | "destructive" | "secondary" {
  switch ((status ?? "").toUpperCase()) {
    case "CONFIRMED":
      return "success";
    case "FAILED":
      return "destructive";
    case "PROCESSING":
      return "secondary";
    default:
      return "warning";
  }
}

function isTerminalStatus(status: string) {
  const s = (status ?? "").toUpperCase();
  return s === "CONFIRMED" || s === "FAILED";
}

function useStatusRefresh(transactionId: string, initialStatus: string) {
  const [status, setStatus] = useState(initialStatus);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  const terminal = isTerminalStatus(status);

  const refresh = useCallback(async () => {
    if (terminal) return;
    setRefreshing(true);
    try {
      const res = await fetch(`/api/status?txn=${transactionId}`);
      const data = await res.json();
      if (data.status) setStatus(data.status);
      if (data.tx_hash) setTxHash(data.tx_hash);
      setLastChecked(new Date());
    } catch {
      /* network failures are non-critical during a demo */
    } finally {
      setRefreshing(false);
    }
  }, [transactionId, terminal]);

  return { status, txHash, refreshing, refresh, lastChecked, terminal };
}

export function ReceiptCard({ receipt }: { receipt: ExecutionReceipt }) {
  if (receipt.type === "blocked") return <BlockedReceipt receipt={receipt} />;
  if (receipt.type === "approval_required")
    return <ApprovalRequiredReceipt receipt={receipt} />;
  return <ApprovedReceipt receipt={receipt} />;
}

function ApprovedReceipt({ receipt }: { receipt: ExecutionReceipt }) {
  const proof = receipt.locusProof!;
  const { status, txHash, refreshing, refresh, lastChecked, terminal } =
    useStatusRefresh(proof.transaction_id, proof.status);

  return (
    <Card className="animate-fade-in border-emerald-500/20">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle className="text-emerald-400">
              Execution Receipt
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              Locus payment submission proof
            </p>
          </div>
          <Badge variant="success" className="px-3 py-1">
            {receipt.lifecycleStatus}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <ProofPanel
          proof={proof}
          status={status}
          txHash={txHash}
          refreshing={refreshing}
          onRefresh={refresh}
          lastChecked={lastChecked}
          terminal={terminal}
          accentColor="emerald"
        />

        {proof.approval_url && (
          <div className="mt-4 rounded-lg border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-xs text-amber-400">
            This payment requires human approval.{" "}
            <a
              href={proof.approval_url}
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold"
            >
              Open approval link
            </a>
          </div>
        )}

        <div className="flex items-center justify-between mt-4">
          <p className="text-xs text-muted-foreground">
            {receipt.request.amount} {receipt.request.asset} to{" "}
            {receipt.request.vendorName} on {receipt.request.chain} —{" "}
            {new Date(receipt.timestamp).toLocaleString()}
          </p>
          {proof.transaction_id && (
            <a
              href={`/receipt/${proof.transaction_id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-emerald-400 hover:text-emerald-300 transition-colors shrink-0 ml-4"
            >
              View Vendor Receipt →
            </a>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function ApprovalRequiredReceipt({ receipt }: { receipt: ExecutionReceipt }) {
  const proof = receipt.locusProof!;
  const { status, txHash, refreshing, refresh, lastChecked, terminal } =
    useStatusRefresh(proof.transaction_id, proof.status);

  return (
    <Card className="animate-fade-in border-amber-500/20">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle className="text-amber-400">
              Approval Required
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              Payment submitted — pending human approval
            </p>
          </div>
          <Badge variant="warning" className="px-3 py-1">
            {receipt.lifecycleStatus}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-lg border border-amber-500/15 bg-amber-500/5 px-4 py-3 text-sm text-amber-400 mb-4">
          This payment exceeds the auto-pay cap and requires human approval before execution.
          The request has been submitted to Locus and is held pending review.
        </div>

        <ProofPanel
          proof={proof}
          status={status}
          txHash={txHash}
          refreshing={refreshing}
          onRefresh={refresh}
          lastChecked={lastChecked}
          terminal={terminal}
          accentColor="amber"
        />

        {proof.approval_url && (
          <div className="mt-4 rounded-lg border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-xs text-amber-400">
            <a
              href={proof.approval_url}
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold"
            >
              Open approval link →
            </a>
          </div>
        )}

        <div className="flex items-center justify-between mt-4">
          <p className="text-xs text-muted-foreground">
            {receipt.request.amount} {receipt.request.asset} to{" "}
            {receipt.request.vendorName} on {receipt.request.chain} —{" "}
            {new Date(receipt.timestamp).toLocaleString()}
          </p>
          {proof.transaction_id && (
            <a
              href={`/receipt/${proof.transaction_id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-amber-400 hover:text-amber-300 transition-colors shrink-0 ml-4"
            >
              View Vendor Receipt →
            </a>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function BlockedReceipt({ receipt }: { receipt: ExecutionReceipt }) {
  return (
    <Card className="animate-fade-in border-red-500/20">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-red-400">
            Payment Blocked
          </CardTitle>
          <Badge variant="destructive" className="px-3 py-1">
            BLOCKED
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-lg border border-red-500/20 bg-red-500/5 px-4 py-3.5 mb-4">
          <p className="text-[11px] uppercase tracking-wide text-red-500 font-semibold">
            Violated rule
          </p>
          <p className="text-sm text-red-400 font-medium mt-1">
            {receipt.violatedRule}
          </p>
        </div>

        <p className="text-sm text-muted-foreground">
          This request was blocked by treasury policy. No payment was submitted.
        </p>

        <p className="text-xs text-muted-foreground mt-4">
          {receipt.request.amount} {receipt.request.asset} to{" "}
          {receipt.request.vendorName} on {receipt.request.chain} —{" "}
          {new Date(receipt.timestamp).toLocaleString()}
        </p>
      </CardContent>
    </Card>
  );
}

/* ── Shared proof panel with live status refresh ───────────────────── */

function ProofPanel({
  proof,
  status,
  txHash,
  refreshing,
  onRefresh,
  lastChecked,
  terminal,
  accentColor,
}: {
  proof: NonNullable<ExecutionReceipt["locusProof"]>;
  status: string;
  txHash: string | null;
  refreshing: boolean;
  onRefresh: () => void;
  lastChecked: Date | null;
  terminal: boolean;
  accentColor: "emerald" | "amber";
}) {
  const borderClass =
    accentColor === "emerald" ? "border-emerald-500" : "border-amber-500";

  return (
    <div>
      <div className="rounded-lg border border-foreground/[0.06] bg-foreground/[0.025] overflow-hidden">
        <div className={`border-l-[3px] ${borderClass}`}>
          <div className="divide-y divide-foreground/[0.05]">
            <ProofRow
              label="transaction_id"
              value={proof.transaction_id || "Unavailable"}
              mono
            />
            <ProofRow
              label="queue_job_id"
              value={proof.queue_job_id || "Unavailable"}
              mono
            />
            <div className="flex items-center justify-between gap-4 px-4 py-2.5 text-xs">
              <span className="text-muted-foreground shrink-0 font-mono">
                status
              </span>
              <span className="flex items-center gap-2">
                <Badge variant={statusVariant(status)} className="ml-2">
                  {status || "UNKNOWN"}
                </Badge>
                {!terminal && (
                  <button
                    onClick={onRefresh}
                    disabled={refreshing}
                    className="text-muted-foreground hover:text-foreground transition-colors disabled:opacity-40"
                    title="Refresh status from Locus"
                  >
                    <RefreshIcon spinning={refreshing} />
                  </button>
                )}
              </span>
            </div>
            {txHash && (
              <ProofRow
                label="tx_hash"
                value={truncateAddress(txHash)}
                full={txHash}
                mono
                href={`${BASESCAN_TX}${txHash}`}
              />
            )}
            <ProofRow
              label="from_address"
              value={truncateAddress(proof.from_address)}
              full={proof.from_address}
              mono
            />
            <ProofRow
              label="to_address"
              value={truncateAddress(proof.to_address)}
              full={proof.to_address}
              mono
            />
            <ProofRow
              label="amount"
              value={
                Number.isFinite(proof.amount)
                  ? `${formatUsdc(proof.amount)} ${proof.token || "USDC"}`
                  : "Unavailable"
              }
            />
            <ProofRow label="token" value={proof.token || "Unavailable"} />
          </div>
        </div>
      </div>

      {lastChecked && (
        <p className="text-[11px] text-muted-foreground mt-2">
          Last checked {lastChecked.toLocaleTimeString()}
        </p>
      )}
    </div>
  );
}

/* ── Primitives ────────────────────────────────────────────────────── */

function ProofRow({
  label,
  value,
  full,
  mono,
  badge,
  href,
}: {
  label: string;
  value: string;
  full?: string;
  mono?: boolean;
  badge?: React.ReactNode;
  href?: string;
}) {
  const content = badge ?? (
    <span
      className={`text-right break-all ${mono ? "font-mono" : "font-medium"}`}
      title={full}
    >
      {value}
    </span>
  );

  return (
    <div className="flex items-center justify-between gap-4 px-4 py-2.5 text-xs">
      <span className="text-muted-foreground shrink-0 font-mono">{label}</span>
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={`text-right break-all font-mono underline decoration-foreground/20 hover:decoration-foreground/50 transition-colors`}
          title={full}
        >
          {value}
        </a>
      ) : (
        content
      )}
    </div>
  );
}

function RefreshIcon({ spinning }: { spinning: boolean }) {
  return (
    <svg
      className={`h-3.5 w-3.5 ${spinning ? "animate-spin" : ""}`}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
      />
    </svg>
  );
}
