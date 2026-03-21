import { NextResponse } from "next/server";
import { LOCUS_API_BASE } from "@/lib/constants";

export async function POST(req: Request) {
  const apiKey = process.env.LOCUS_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  try {
    const { vendorEmail, vendorName, amount, asset, transactionId, receiptBaseUrl } =
      await req.json();

    if (!vendorEmail || typeof vendorEmail !== "string") {
      return NextResponse.json({ ok: true, skipped: true, reason: "no_email" });
    }

    const res = await fetch(`${LOCUS_API_BASE}/wrapped/resend/send-email`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "onboarding@resend.dev",
        to: vendorEmail,
        subject: `Payment received — ${amount} ${asset} from SpendBound`,
        html: `
          <div style="font-family: -apple-system, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px;">
            <h2 style="margin: 0 0 16px;">Payment Confirmation</h2>
            <p>Hi ${vendorName || "Vendor"},</p>
            <p>A payment of <strong>${amount} ${asset}</strong> has been submitted to your wallet via SpendBound.</p>
            ${transactionId ? `<p style="font-size: 13px; color: #666;">Transaction ID: <code>${transactionId}</code></p>` : ""}
            ${transactionId && receiptBaseUrl ? `<p style="margin-top: 16px;"><a href="${receiptBaseUrl}/receipt/${transactionId}" style="display: inline-block; background: #111; color: #fff; padding: 10px 20px; border-radius: 6px; text-decoration: none; font-size: 14px;">View Receipt →</a></p>` : ""}
            <hr style="border: none; border-top: 1px solid #eee; margin: 24px 0;" />
            <p style="font-size: 12px; color: #999;">
              This payment was processed by an AI agent operating under treasury policy.
              Powered by <a href="https://paywithlocus.com" style="color: #666;">Locus</a>.
            </p>
          </div>
        `,
      }),
    });

    const data = await res.json().catch(() => ({}));
    return NextResponse.json({ ok: res.ok, data });
  } catch {
    return NextResponse.json({ ok: false });
  }
}
