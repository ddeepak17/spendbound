import { NextResponse } from "next/server";
import { LOCUS_API_BASE } from "@/lib/constants";

const SYSTEM_PROMPT = `You are a payment extraction agent. Extract structured payment details from invoice text, emails, or payment descriptions.

Return a JSON object with exactly these fields:
- vendorName: string (the vendor or payee name)
- vendorEmail: string or null (the vendor's email address if present, otherwise null)
- recipientAddress: string or null — the payee's Base wallet (0x + 40 hex chars). If the text has no wallet address, use null. Do not use the string "null"; use JSON null or omit. Never invent a wallet address.
- amount: number (the payment amount)
- asset: string (the token/currency, default "USDC")
- chain: string (the blockchain network, default "Base")
- category: string (the payment category, default "vendor-services")
- memo: string (a brief description of what the payment is for)

If a field cannot be determined from the text, use sensible defaults. Always return valid JSON.`;

export async function POST(req: Request) {
  const apiKey = process.env.LOCUS_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "LOCUS_API_KEY not set" },
      { status: 500 }
    );
  }

  try {
    const { text } = await req.json();
    if (!text || typeof text !== "string" || !text.trim()) {
      return NextResponse.json(
        { error: "Missing invoice text" },
        { status: 400 }
      );
    }

    const res = await fetch(`${LOCUS_API_BASE}/wrapped/openai/chat`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4.1-nano",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: text },
        ],
        temperature: 0,
        max_tokens: 300,
        response_format: { type: "json_object" },
      }),
    });

    const json = await res.json();

    if (!json.success) {
      throw new Error(json.message || "Locus wrapped API call failed");
    }

    const content = json.data?.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error("No response from AI model");
    }

    const parsed = JSON.parse(content);
    return NextResponse.json({ parsed });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
