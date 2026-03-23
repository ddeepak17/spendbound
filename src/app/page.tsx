"use client";

import { useState, useRef } from "react";
import dynamic from "next/dynamic";
import type {
  PaymentRequestInput,
  NormalizedPaymentRequest,
  PolicyDecision,
  DecisionLogEntry,
  ExecutionReceipt,
} from "@/lib/types";
import type { CheckoutSuccessData } from "@withlocus/checkout-react";
import { DEMO_POLICY } from "@/lib/demo-data";
import { PolicyCard } from "@/components/policy-card";
import { InvoiceInput, SAMPLE_INVOICES } from "@/components/invoice-input";
import { PaymentRequestForm } from "@/components/payment-request-form";
import { DecisionCard } from "@/components/decision-card";
import { ReceiptCard } from "@/components/receipt-card";
import { HistoryPanel } from "@/components/history-panel";
import type { HistoryEntry } from "@/components/history-panel";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { HeroSection } from "@/components/ui/hero-section-dark";

const LocusCheckout = dynamic(
  () =>
    import("@withlocus/checkout-react").then((mod) => mod.LocusCheckout),
  { ssr: false }
);

const NeuralBackground = dynamic(
  () => import("@/components/ui/flow-field-background"),
  { ssr: false }
);

export default function Home() {
  const [decision, setDecision] = useState<PolicyDecision | null>(null);
  const [normalizedReq, setNormalizedReq] =
    useState<NormalizedPaymentRequest | null>(null);
  const [log, setLog] = useState<DecisionLogEntry[]>([]);
  const [receipt, setReceipt] = useState<ExecutionReceipt | null>(null);
  const [lastInput, setLastInput] = useState<PaymentRequestInput | null>(null);
  const [loading, setLoading] = useState(false);

  const [agentPrefill, setAgentPrefill] =
    useState<PaymentRequestInput | null>(null);

  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const historyIdRef = useRef(0);

  const [agentStage, setAgentStage] = useState<
    "idle" | "parsing" | "verifying" | "evaluating" | "submitting" | "notifying"
  >("idle");

  const [checkoutSessionId, setCheckoutSessionId] = useState<string | null>(
    null
  );
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);

  const [autoDemo, setAutoDemo] = useState(false);
  const [autoDemoStep, setAutoDemoStep] = useState(-1);

  async function runAutoDemo() {
    if (autoDemo || loading) return;
    setAutoDemo(true);

    for (let i = 0; i < SAMPLE_INVOICES.length; i++) {
      setAutoDemoStep(i);
      handleReset();
      await new Promise((r) => setTimeout(r, 400));

      try {
        await handleAgentProcess(SAMPLE_INVOICES[i].text);
      } catch {
        /* continue to next */
      }

      await new Promise((r) => setTimeout(r, 3000));
    }

    setAutoDemo(false);
    setAutoDemoStep(-1);
  }

  async function handleEvaluate(input: PaymentRequestInput) {
    setLoading(true);
    setReceipt(null);
    setCheckoutSessionId(null);
    setCheckoutUrl(null);
    setLastInput(input);

    try {
      const res = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setDecision(data.decision);
      setNormalizedReq(data.normalized);
      setLog(data.log);

      historyIdRef.current += 1;
      setHistory((prev) => [
        ...prev,
        {
          id: historyIdRef.current,
          vendor: data.normalized.vendorName,
          amount: data.normalized.amount,
          asset: data.normalized.asset,
          outcome: data.decision.outcome,
          timestamp: data.decision.evaluatedAt,
        },
      ]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleAgentProcess(text: string) {
    setLoading(true);
    setReceipt(null);
    setCheckoutSessionId(null);
    setCheckoutUrl(null);
    setAgentStage("parsing");

    try {
      // 1. Parse invoice via Locus wrapped OpenAI
      const parseRes = await fetch("/api/parse-invoice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const parseData = await parseRes.json();
      if (parseData.error) throw new Error(parseData.error);
      if (!parseData.parsed) throw new Error("No parsed data returned");

      const vendorEmail: string | null =
        parseData.parsed.vendorEmail &&
        String(parseData.parsed.vendorEmail).trim() &&
        String(parseData.parsed.vendorEmail).toLowerCase() !== "null"
          ? String(parseData.parsed.vendorEmail).trim()
          : null;

      const input: PaymentRequestInput = {
        vendorName: parseData.parsed.vendorName || "",
        recipientAddress: coerceParsedWallet(parseData.parsed.recipientAddress),
        amount: parseData.parsed.amount ?? "",
        asset: parseData.parsed.asset || "USDC",
        chain: parseData.parsed.chain || "Base",
        category: parseData.parsed.category || "vendor-services",
        memo: parseData.parsed.memo || "",
        ...(vendorEmail ? { vendorEmail } : {}),
      };

      setAgentPrefill({ ...input });
      setLastInput(input);

      // 2. Verify vendor via Locus wrapped Exa
      setAgentStage("verifying");
      fetch("/api/verify-vendor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vendorName: input.vendorName }),
      }).catch(() => {});

      await new Promise((r) => setTimeout(r, 800));

      // 3. Evaluate against treasury policy
      setAgentStage("evaluating");

      const evalRes = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const evalData = await evalRes.json();
      if (evalData.error) throw new Error(evalData.error);

      setDecision(evalData.decision);
      setNormalizedReq(evalData.normalized);
      setLog(evalData.log);

      historyIdRef.current += 1;
      const hId = historyIdRef.current;
      setHistory((prev) => [
        ...prev,
        {
          id: hId,
          vendor: evalData.normalized.vendorName,
          amount: evalData.normalized.amount,
          asset: evalData.normalized.asset,
          outcome: evalData.decision.outcome,
          timestamp: evalData.decision.evaluatedAt,
        },
      ]);

      // Log decision reasoning to Locus feedback (fire-and-forget)
      fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: "agent_decision",
          message: JSON.stringify({
            vendor: evalData.normalized.vendorName,
            amount: evalData.normalized.amount,
            outcome: evalData.decision.outcome,
            reason: evalData.decision.reason,
            rules: evalData.decision.rules,
            evaluatedAt: evalData.decision.evaluatedAt,
          }),
        }),
      }).catch(() => {});

      // 4. Execute if APPROVED
      if (evalData.decision.outcome === "APPROVED") {
        setAgentStage("submitting");
        const payRes = await fetch("/api/pay", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });
        const payData = await payRes.json();
        if (!payData.error) {
          setReceipt(payData.receipt);
          setLog(payData.log);

          const txId = payData.receipt?.locusProof?.transaction_id;
          if (txId) {
            setHistory((prev) =>
              prev.map((e) =>
                e.id === hId ? { ...e, transactionId: txId } : e
              )
            );
          }

          // 5. Notify vendor via Locus wrapped Resend (fire-and-forget)
          if (input.vendorEmail) {
            setAgentStage("notifying");
            fetch("/api/notify-vendor", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                vendorEmail: input.vendorEmail,
                vendorName: input.vendorName,
                amount: evalData.normalized.amount,
                asset: evalData.normalized.asset,
                transactionId: txId || "",
                receiptBaseUrl: window.location.origin,
              }),
            }).catch(() => {});
            await new Promise((r) => setTimeout(r, 600));
          }
        }
      }
    } catch (err) {
      console.error(err);
      throw err;
    } finally {
      setLoading(false);
      setAgentStage("idle");
    }
  }

  async function handleSubmitPayment() {
    if (!lastInput) return;
    if (
      decision?.outcome !== "APPROVED" &&
      decision?.outcome !== "APPROVAL_REQUIRED"
    )
      return;
    setLoading(true);

    try {
      const res = await fetch("/api/pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lastInput),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setReceipt(data.receipt);
      setLog(data.log);

      if (data.receipt?.locusProof?.transaction_id) {
        setHistory((prev) =>
          prev.map((e) =>
            e.id === historyIdRef.current
              ? { ...e, transactionId: data.receipt.locusProof.transaction_id }
              : e
          )
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleCheckoutApproval() {
    if (!lastInput || !normalizedReq) return;
    setLoading(true);

    try {
      const res = await fetch("/api/checkout/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: normalizedReq.amount,
          description: `${normalizedReq.vendorName} — ${normalizedReq.memo || "SpendBound payment"}`,
        }),
      });
      const data = await res.json();

      if (data.sessionId) {
        setCheckoutSessionId(data.sessionId);
        setCheckoutUrl(data.checkoutUrl ?? null);
      } else {
        await handleSubmitPayment();
      }
    } catch {
      await handleSubmitPayment();
    } finally {
      setLoading(false);
    }
  }

  function handleCheckoutSuccess(data: CheckoutSuccessData) {
    if (!normalizedReq || !decision) return;

    const checkoutReceipt: ExecutionReceipt = {
      type: "approval_required",
      request: normalizedReq,
      decision,
      locusProof: {
        transaction_id: data.sessionId,
        queue_job_id: "",
        status: "CONFIRMED",
        from_address: data.payerAddress,
        to_address: normalizedReq.recipientAddress,
        amount: parseFloat(data.amount),
        token: data.currency,
        tx_hash: data.txHash,
      },
      lifecycleStatus: "CONFIRMED",
      timestamp: data.paidAt || new Date().toISOString(),
    };

    setReceipt(checkoutReceipt);
    setCheckoutSessionId(null);
    setCheckoutUrl(null);
  }

  function handleReset() {
    setDecision(null);
    setNormalizedReq(null);
    setLog([]);
    setReceipt(null);
    setLastInput(null);
    setAgentPrefill(null);
    setCheckoutSessionId(null);
    setCheckoutUrl(null);
  }

  return (
    <main className="relative min-h-screen bg-background">
      <div className="fixed inset-0 z-0">
        <NeuralBackground
          color="#10b981"
          trailOpacity={0.06}
          particleCount={500}
          speed={0.5}
        />
      </div>

      <div className="relative z-10">
        <HeroSection
          title="Base · USDC · Live"
          subtitle={{
            regular: "SpendBound — guardrails for ",
            gradient: "agentic payments",
          }}
          description="The problem isn't whether an agent can pay — it's whether it pays only when it should. SpendBound enforces treasury policy before execution and proves every decision with a receipt."
          ctaText=""
          ctaHref=""
          gridOptions={{
            angle: 65,
            opacity: 0.3,
            cellSize: 50,
            lightLineColor: "#10b981",
            darkLineColor: "#10b981",
          }}
        />

      <div className="mx-auto max-w-5xl px-4 sm:px-8 py-5 sm:py-7">
        <div className="space-y-5">
          <PolicyCard policy={DEMO_POLICY} />
          <InvoiceInput
            onProcess={handleAgentProcess}
            disabled={loading || autoDemo}
            stage={agentStage}
          />

          {!decision && (
            <button
              onClick={runAutoDemo}
              disabled={loading || autoDemo}
              className="w-full flex items-center justify-center gap-2 rounded-lg border border-dashed border-border py-2.5 text-xs font-medium text-foreground/82 hover:text-foreground hover:border-muted-foreground/35 transition-colors disabled:opacity-40"
            >
              {autoDemo ? (
                <>
                  <Spinner />
                  <span className="text-foreground/85 tracking-wide">
                    Running demo — {SAMPLE_INVOICES[autoDemoStep]?.label ?? "…"}
                  </span>
                </>
              ) : (
                <span className="tracking-wide">
                  ▶ Run Full Agent Demo — auto-pay · approval · blocked
                </span>
              )}
            </button>
          )}

          <div className="relative py-2">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-dashed border-border" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-background px-4 text-[11px] font-medium uppercase tracking-[0.16em] text-foreground/68">
                or fill in manually
              </span>
            </div>
          </div>

          <PaymentRequestForm
            onEvaluate={handleEvaluate}
            disabled={loading}
            agentPrefill={agentPrefill}
          />

          {decision && (
            <div className="space-y-6">
              <DecisionCard decision={decision} log={log} />

              {/* APPROVED → auto-pay via Locus pay/send */}
              {decision.outcome === "APPROVED" && !receipt && (
                <Button
                  variant="success"
                  onClick={handleSubmitPayment}
                  disabled={loading}
                  className="w-full h-11"
                >
                  {loading ? (
                    <>
                      <Spinner /> Submitting to Locus…
                    </>
                  ) : (
                    "Submit Payment via Locus"
                  )}
                </Button>
              )}

              {/* APPROVAL_REQUIRED → Checkout or fallback */}
              {decision.outcome === "APPROVAL_REQUIRED" &&
                !receipt &&
                (checkoutSessionId ? (
                  <Card className="border-amber-500/20 overflow-hidden">
                    <CardContent className="p-0">
                      <div className="bg-amber-500/5 border-b border-amber-500/10 px-4 py-3">
                        <p className="text-sm font-medium text-amber-400">
                          Human approval required
                        </p>
                        <p className="text-xs text-amber-400/60 mt-0.5">
                          Complete payment via Locus Checkout to authorize this
                          transaction.
                        </p>
                      </div>
                      <div className="p-4">
                        <LocusCheckout
                          sessionId={checkoutSessionId}
                          mode="embedded"
                          checkoutUrl={
                            checkoutUrl ??
                            "https://beta-checkout.paywithlocus.com"
                          }
                          onSuccess={handleCheckoutSuccess}
                          onCancel={() => {
                            setCheckoutSessionId(null);
                            setCheckoutUrl(null);
                          }}
                          onError={() => {
                            setCheckoutSessionId(null);
                            setCheckoutUrl(null);
                          }}
                          style={{ minHeight: 480 }}
                        />
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-2">
                    <Button
                      variant="outline"
                      onClick={handleCheckoutApproval}
                      disabled={loading}
                      className="w-full h-11 border-amber-500/30 text-amber-400 hover:bg-amber-500/10"
                    >
                      {loading ? (
                        <>
                          <Spinner /> Creating checkout session…
                        </>
                      ) : (
                        "Approve via Locus Checkout"
                      )}
                    </Button>
                    <button
                      onClick={handleSubmitPayment}
                      disabled={loading}
                      className="w-full text-xs text-muted-foreground hover:text-foreground transition-colors py-1"
                    >
                      Or submit directly via Locus
                    </button>
                  </div>
                ))}

              {receipt && <ReceiptCard receipt={receipt} />}

              {(receipt || decision.outcome === "BLOCKED") && (
                <Button
                  variant="outline"
                  onClick={handleReset}
                  className="w-full"
                >
                  New Request
                </Button>
              )}
            </div>
          )}
        </div>

        {history.length > 0 && (
          <div className="mt-6">
            <HistoryPanel entries={history} />
          </div>
        )}
      </div>

      <footer className="border-t border-border mt-16">
        <div className="mx-auto max-w-5xl px-6 sm:px-8 py-5 flex items-center justify-between">
          <span className="text-[11px] text-muted-foreground">
            SpendBound · Synthesis 2026
          </span>
          <a
            href="https://paywithlocus.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
          >
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Powered by Locus
          </a>
        </div>
      </footer>
      </div>
    </main>
  );
}

/** Normalize parser output so JSON null / literal "null" become an empty wallet field. */
function coerceParsedWallet(raw: unknown): string {
  if (raw == null) return "";
  const s = String(raw).trim();
  if (!s) return "";
  const lower = s.toLowerCase();
  if (lower === "null" || lower === "undefined" || lower === "none" || lower === "n/a") {
    return "";
  }
  return s;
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
