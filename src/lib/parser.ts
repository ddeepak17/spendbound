import type { PaymentRequestInput, NormalizedPaymentRequest } from "./types";
import { CHAIN, ASSET, CATEGORY } from "./constants";

export function normalizeRequest(
  input: PaymentRequestInput
): NormalizedPaymentRequest {
  const chain = normalizeChain(input.chain);
  const asset = normalizeAsset(input.asset);
  const category = (input.category || CATEGORY).toLowerCase().trim();
  const address = normalizeAddress(input.recipientAddress);
  const vendorEmail = normalizeVendorEmail(input.vendorEmail);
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
    ...(vendorEmail ? { vendorEmail } : {}),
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

/** Treat JSON null, literal "null", etc. as no wallet (email escrow path). */
function normalizeAddress(raw: unknown): string {
  const trimmed = coerceOptionalString(raw);
  if (!trimmed) return "";
  if (!/^0x[a-fA-F0-9]{40}$/.test(trimmed)) {
    throw new Error(`Invalid wallet address: use a valid 0x… address or leave empty when paying by vendor email.`);
  }
  return trimmed;
}

function normalizeVendorEmail(raw: unknown): string | undefined {
  const s = coerceOptionalString(raw);
  if (!s) return undefined;
  return s;
}

function coerceOptionalString(raw: unknown): string {
  if (raw == null) return "";
  const s = String(raw).trim();
  if (!s) return "";
  const lower = s.toLowerCase();
  if (lower === "null" || lower === "undefined" || lower === "none" || lower === "n/a") {
    return "";
  }
  return s;
}
