export interface ApprovedVendor {
  name: string;
  address: string;
}

export interface TreasuryPolicy {
  id: string;
  name: string;
  approvedVendors: ApprovedVendor[];
  allowedChain: string;
  allowedAsset: string;
  allowedCategory: string;
  autoPayCapUsdc: number;
  approvalThresholdUsdc: number;
}

export interface PaymentRequestInput {
  vendorName: string;
  recipientAddress: string;
  amount: number | string;
  asset?: string;
  chain?: string;
  category?: string;
  memo?: string;
}

export interface NormalizedPaymentRequest {
  vendorName: string;
  recipientAddress: string;
  amount: number;
  asset: string;
  chain: string;
  category: string;
  memo: string;
}

export interface PolicyRuleResult {
  rule: string;
  passed: boolean;
  detail: string;
}

export interface PolicyDecision {
  outcome: "APPROVED" | "APPROVAL_REQUIRED" | "BLOCKED";
  reason: string;
  rules: PolicyRuleResult[];
  violatedRule: string | null;
  evaluatedAt: string;
}

export type PaymentLifecycleStatus =
  | "APPROVED_BY_POLICY"
  | "APPROVAL_REQUIRED"
  | "SUBMITTED_TO_LOCUS"
  | "QUEUED"
  | "PENDING_APPROVAL"
  | "PROCESSING"
  | "CONFIRMED"
  | "FAILED";

export interface LocusExecutionProof {
  transaction_id: string;
  queue_job_id: string;
  status: string;
  from_address: string;
  to_address: string;
  amount: number;
  token: string;
  approval_url?: string;
  tx_hash?: string | null;
}

export interface ExecutionReceipt {
  type: "approved" | "approval_required" | "blocked";
  request: NormalizedPaymentRequest;
  decision: PolicyDecision;
  locusProof?: LocusExecutionProof;
  lifecycleStatus?: PaymentLifecycleStatus;
  violatedRule?: string;
  timestamp: string;
}

export interface DecisionLogEntry {
  step: string;
  detail: string;
  timestamp: string;
}
