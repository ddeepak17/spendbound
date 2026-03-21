import { NextResponse } from "next/server";
import { LOCUS_API_BASE } from "@/lib/constants";

export async function POST(req: Request) {
  const apiKey = process.env.LOCUS_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  try {
    const { category, message } = await req.json();

    const res = await fetch(`${LOCUS_API_BASE}/feedback`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        category: category || "agent_decision",
        message: typeof message === "string" ? message : JSON.stringify(message),
      }),
    });

    const data = await res.json().catch(() => ({}));
    return NextResponse.json({ ok: res.ok, data });
  } catch {
    return NextResponse.json({ ok: false });
  }
}
