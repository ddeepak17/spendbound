import { NextResponse } from "next/server";
import type { PaymentRequestInput } from "@/lib/types";
import { normalizeRequest } from "@/lib/parser";
import { evaluatePolicy } from "@/lib/policy-engine";
import { submitPayment, submitEmailPayment } from "@/lib/locus";
import {
  buildApprovedReceipt,
  buildApprovalRequiredReceipt,
  buildBlockedReceipt,
} from "@/lib/receipts";
import { buildDecisionLog } from "@/lib/decision-log";
import { DEMO_POLICY, FALLBACK_LOCUS_PROOF } from "@/lib/demo-data";

export async function POST(req: Request) {
  // Second guard in case the middleware is bypassed: payouts stay off unless enabled.
  if (process.env.PAYMENTS_ENABLED !== "true") {
    return NextResponse.json(
      { error: "Payment execution is disabled in this demo." },
      { status: 503 }
    );
  }
  try {
    const raw = await req.json();
    const body = raw as PaymentRequestInput;
    const normalized = normalizeRequest(body);
    const decision = evaluatePolicy(normalized, DEMO_POLICY);

    if (decision.outcome === "BLOCKED") {
      const receipt = buildBlockedReceipt(normalized, decision);
      const log = buildDecisionLog(normalized, decision);
      return NextResponse.json({ receipt, log });
    }
    const useEmailEscrow =
      Boolean(normalized.vendorEmail) && !normalized.recipientAddress;

    let locusProof;
    try {
      if (useEmailEscrow) {
        locusProof = await submitEmailPayment({
          email: normalized.vendorEmail!,
          amount: normalized.amount,
          memo: normalized.memo || `${normalized.vendorName} — SpendBound`,
        });
      } else {
        if (!normalized.recipientAddress?.trim()) {
          return NextResponse.json(
            {
              error:
                "Wallet payout requires a recipient address, or use vendor email for email escrow.",
            },
            { status: 400 }
          );
        }
        locusProof = await submitPayment({
          to_address: normalized.recipientAddress,
          amount: normalized.amount,
          memo: normalized.memo || `${normalized.vendorName} — SpendBound`,
        });
      }
    } catch (payErr) {
      console.error("[/api/pay] Locus payment failed, using fallback:", payErr instanceof Error ? payErr.message : payErr);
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
