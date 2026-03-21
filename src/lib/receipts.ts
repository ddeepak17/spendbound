import type {
  NormalizedPaymentRequest,
  PolicyDecision,
  LocusExecutionProof,
  ExecutionReceipt,
  PaymentLifecycleStatus,
} from "./types";

export function buildApprovedReceipt(
  request: NormalizedPaymentRequest,
  decision: PolicyDecision,
  locusProof: LocusExecutionProof
): ExecutionReceipt {
  return {
    type: "approved",
    request,
    decision,
    locusProof,
    lifecycleStatus: mapLocusStatus(locusProof.status),
    timestamp: new Date().toISOString(),
  };
}

export function buildApprovalRequiredReceipt(
  request: NormalizedPaymentRequest,
  decision: PolicyDecision,
  locusProof: LocusExecutionProof
): ExecutionReceipt {
  const locusStatus = locusProof.status.toUpperCase();
  const lifecycle: PaymentLifecycleStatus =
    locusStatus === "PENDING_APPROVAL"
      ? "PENDING_APPROVAL"
      : "APPROVAL_REQUIRED";

  return {
    type: "approval_required",
    request,
    decision,
    locusProof,
    lifecycleStatus: lifecycle,
    timestamp: new Date().toISOString(),
  };
}

export function buildBlockedReceipt(
  request: NormalizedPaymentRequest,
  decision: PolicyDecision
): ExecutionReceipt {
  return {
    type: "blocked",
    request,
    decision,
    violatedRule: decision.violatedRule ?? undefined,
    timestamp: new Date().toISOString(),
  };
}

function mapLocusStatus(raw: string): PaymentLifecycleStatus {
  const upper = raw.toUpperCase();
  switch (upper) {
    case "QUEUED":
      return "QUEUED";
    case "PENDING_APPROVAL":
      return "PENDING_APPROVAL";
    case "PROCESSING":
      return "PROCESSING";
    case "CONFIRMED":
      return "CONFIRMED";
    case "FAILED":
      return "FAILED";
    default:
      return "SUBMITTED_TO_LOCUS";
  }
}
