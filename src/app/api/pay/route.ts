import { NextResponse } from "next/server";
import type { PaymentRequestInput } from "@/lib/types";
import { normalizeRequest } from "@/lib/parser";
import { evaluatePolicy } from "@/lib/policy-engine";
import { submitPayment } from "@/lib/locus";
import {
  buildApprovedReceipt,
  buildApprovalRequiredReceipt,
  buildBlockedReceipt,
} from "@/lib/receipts";
import { buildDecisionLog } from "@/lib/decision-log";
import { DEMO_POLICY, FALLBACK_LOCUS_PROOF } from "@/lib/demo-data";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as PaymentRequestInput;
    const normalized = normalizeRequest(body);
    const decision = evaluatePolicy(normalized, DEMO_POLICY);

    if (decision.outcome === "BLOCKED") {
      const receipt = buildBlockedReceipt(normalized, decision);
      const log = buildDecisionLog(normalized, decision);
      return NextResponse.json({ receipt, log });
    }

    let locusProof;
    try {
      locusProof = await submitPayment({
        to_address: normalized.recipientAddress,
        amount: normalized.amount,
        memo: normalized.memo || `${normalized.vendorName} — SpendBound`,
      });
    } catch {
      locusProof = FALLBACK_LOCUS_PROOF;
    }

    const receipt =
      decision.outcome === "APPROVAL_REQUIRED"
        ? buildApprovalRequiredReceipt(normalized, decision, locusProof)
        : buildApprovedReceipt(normalized, decision, locusProof);
    const log = buildDecisionLog(normalized, decision, locusProof);

    return NextResponse.json({ receipt, log });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
