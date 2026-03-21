import type { PaymentRequestInput, NormalizedPaymentRequest } from "./types";
import { CHAIN, ASSET, CATEGORY } from "./constants";

export function normalizeRequest(
  input: PaymentRequestInput
): NormalizedPaymentRequest {
  const chain = normalizeChain(input.chain);
  const asset = normalizeAsset(input.asset);
  const category = (input.category || CATEGORY).toLowerCase().trim();
  const address = normalizeAddress(input.recipientAddress);
  const amount =
    typeof input.amount === "string" ? parseFloat(input.amount) : input.amount;

  if (Number.isNaN(amount) || amount <= 0) {
    throw new Error(`Invalid amount: ${input.amount}`);
  }

  return {
    vendorName: input.vendorName.trim(),
    recipientAddress: address,
    amount,
    asset,
    chain,
    category,
    memo: (input.memo || "").trim(),
  };
}

function normalizeChain(raw?: string): string {
  const v = (raw || CHAIN).trim().toLowerCase();
  if (v === "base") return "Base";
  return raw?.trim() || CHAIN;
}

function normalizeAsset(raw?: string): string {
  const v = (raw || ASSET).trim().toUpperCase();
  if (v === "USDC") return "USDC";
  return raw?.trim() || ASSET;
}

function normalizeAddress(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (!/^0x[a-fA-F0-9]{40}$/.test(trimmed)) {
    throw new Error(`Invalid address: ${trimmed}`);
  }
  return trimmed;
}
