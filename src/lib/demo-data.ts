import type {
  TreasuryPolicy,
  PaymentRequestInput,
  LocusExecutionProof,
} from "./types";

export const DEMO_VENDOR_ADDRESS =
  "0x8C9989750Ed40b50020b0b0a827b4f87B0714D9b";

export const DEMO_POLICY: TreasuryPolicy = {
  id: "policy-001",
  name: "Vendor Auto-Pay Policy",
  approvedVendors: [
    { name: "Cloudworks Studio", address: DEMO_VENDOR_ADDRESS },
  ],
  allowedChain: "Base",
  allowedAsset: "USDC",
  allowedCategory: "vendor-services",
  autoPayCapUsdc: 5,
  approvalThresholdUsdc: 25,
};

export const DEMO_APPROVED_REQUEST: PaymentRequestInput = {
  vendorName: "Cloudworks Studio",
  recipientAddress: DEMO_VENDOR_ADDRESS,
  amount: 3,
  asset: "USDC",
  chain: "Base",
  category: "vendor-services",
  memo: "March design retainer — Cloudworks Studio",
};

export const DEMO_APPROVAL_REQUEST: PaymentRequestInput = {
  vendorName: "Cloudworks Studio",
  recipientAddress: DEMO_VENDOR_ADDRESS,
  amount: 10,
  asset: "USDC",
  chain: "Base",
  category: "vendor-services",
  memo: "Q2 brand refresh — Cloudworks Studio",
};

export const DEMO_BLOCKED_REQUEST: PaymentRequestInput = {
  vendorName: "Cloudworks Studio",
  recipientAddress: DEMO_VENDOR_ADDRESS,
  amount: 50,
  asset: "USDC",
  chain: "Base",
  category: "vendor-services",
  memo: "Annual design package — Cloudworks Studio",
};

/** Captured from our real Locus smoke test on 2026-03-20. */
export const FALLBACK_LOCUS_PROOF: LocusExecutionProof = {
  transaction_id: "5348710b-77a9-478a-b16b-650050d9973f",
  queue_job_id: "056307ba-5572-4a03-adf4-e3ca114cf39f",
  status: "QUEUED",
  from_address: "0x080c80e1996836d2726d617b0fa7d45faf57062a",
  to_address: "0x8c9989750ed40b50020b0b0a827b4f87b0714d9b",
  amount: 0.01,
  token: "USDC",
};
