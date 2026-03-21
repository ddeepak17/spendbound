import { NextResponse } from "next/server";
import { LOCUS_API_BASE } from "@/lib/constants";

export async function POST(req: Request) {
  const apiKey = process.env.LOCUS_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "LOCUS_API_KEY not set" },
      { status: 500 }
    );
  }

  try {
    const body = await req.json();
    const { amount, description } = body;

    const res = await fetch(`${LOCUS_API_BASE}/checkout/sessions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: String(amount),
        description: description || "SpendBound payment",
      }),
    });

    const json = await res.json();

    if (!json.success || !json.data?.id) {
      throw new Error(json.message || "Failed to create checkout session");
    }

    return NextResponse.json({
      sessionId: json.data.id,
      checkoutUrl: json.data.checkoutUrl,
      expiresAt: json.data.expiresAt,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
