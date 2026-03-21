import { NextResponse } from "next/server";
import { getTransactionStatus } from "@/lib/locus";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const txn = searchParams.get("txn");

  if (!txn) {
    return NextResponse.json(
      { error: "Missing txn query parameter" },
      { status: 400 }
    );
  }

  try {
    const result = await getTransactionStatus(txn);
    return NextResponse.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
