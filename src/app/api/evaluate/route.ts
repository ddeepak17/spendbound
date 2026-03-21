import { NextResponse } from "next/server";
import type { PaymentRequestInput } from "@/lib/types";
import { normalizeRequest } from "@/lib/parser";
import { evaluatePolicy } from "@/lib/policy-engine";
import { buildDecisionLog } from "@/lib/decision-log";
import { DEMO_POLICY } from "@/lib/demo-data";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as PaymentRequestInput;
    const normalized = normalizeRequest(body);
    const decision = evaluatePolicy(normalized, DEMO_POLICY);
    const log = buildDecisionLog(normalized, decision);

    return NextResponse.json({ normalized, decision, log });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
