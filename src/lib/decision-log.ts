import type {
  NormalizedPaymentRequest,
  PolicyDecision,
  DecisionLogEntry,
  LocusExecutionProof,
} from "./types";

export function buildDecisionLog(
  request: NormalizedPaymentRequest,
  decision: PolicyDecision,
  locusProof?: LocusExecutionProof
): DecisionLogEntry[] {
  const now = () => new Date().toISOString();
  const entries: DecisionLogEntry[] = [];

  const payeeHint = request.recipientAddress?.trim()
    ? request.recipientAddress
    : request.vendorEmail
      ? `email: ${request.vendorEmail}`
      : "(no address)";

  entries.push({
    step: "Request received",
    detail: `${request.amount} ${request.asset} to ${request.vendorName} (${payeeHint})`,
    timestamp: now(),
  });

  entries.push({
    step: "Request normalized",
    detail: `Chain=${request.chain}, Asset=${request.asset}, Category=${request.category}, Amount=${request.amount}`,
    timestamp: now(),
  });

  entries.push({
    step: "Policy evaluated",
    detail: `${decision.rules.filter((r) => r.passed).length}/${decision.rules.length} rules passed`,
    timestamp: now(),
  });

  entries.push({
    step: `Decision: ${decision.outcome}`,
    detail: decision.reason,
    timestamp: now(),
  });

  if (
    (decision.outcome === "APPROVED" ||
      decision.outcome === "APPROVAL_REQUIRED") &&
    locusProof
  ) {
    entries.push({
      step: "Payment submitted to Locus",
      detail: `transaction_id=${locusProof.transaction_id}, status=${locusProof.status}`,
      timestamp: now(),
    });
  }

  if (decision.outcome === "APPROVAL_REQUIRED" && locusProof?.approval_url) {
    entries.push({
      step: "Human approval required",
      detail: "Payment is pending human approval before execution.",
      timestamp: now(),
    });
  }

  if (decision.outcome === "BLOCKED") {
    entries.push({
      step: "Payment not submitted",
      detail: `Blocked by rule: ${decision.violatedRule}`,
      timestamp: now(),
    });
  }

  return entries;
}
