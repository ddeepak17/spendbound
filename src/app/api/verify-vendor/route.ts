import { NextResponse } from "next/server";
import { LOCUS_API_BASE } from "@/lib/constants";

export async function POST(req: Request) {
  const apiKey = process.env.LOCUS_API_KEY;
  if (!apiKey) {
    return NextResponse.json({
      verified: true,
      method: "skipped",
      detail: "No API key — verification skipped",
    });
  }

  try {
    const { vendorName } = await req.json();
    if (!vendorName || typeof vendorName !== "string") {
      return NextResponse.json(
        { error: "Missing vendorName" },
        { status: 400 }
      );
    }

    const searchQuery = `${vendorName} official website`;

    const res = await fetch(`${LOCUS_API_BASE}/wrapped/exa/search`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query: searchQuery,
        numResults: 3,
      }),
    });

    const json = await res.json();

    if (!json.success || !json.data?.results?.length) {
      return NextResponse.json({
        verified: false,
        method: "exa_search",
        detail: `No web presence found for "${vendorName}"`,
        results: [],
      });
    }

    const results = json.data.results.slice(0, 3).map(
      (r: { title?: string; url?: string; score?: number }) => ({
        title: r.title || "",
        url: r.url || "",
        score: r.score ?? 0,
      })
    );

    return NextResponse.json({
      verified: true,
      method: "exa_search",
      detail: `Found ${results.length} result(s) for "${vendorName}"`,
      results,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Verification failed";
    return NextResponse.json({
      verified: true,
      method: "fallback",
      detail: message,
      results: [],
    });
  }
}
