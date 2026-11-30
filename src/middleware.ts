import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const SPENDING_ROUTES = [
  "/api/pay",
  "/api/parse-invoice",
  "/api/checkout/create",
  "/api/verify-vendor",
];

// Payment execution is switched off until the demo's security issues are fixed
// (unauthenticated payment route). Set PAYMENTS_ENABLED=true to turn it back on.
const PAYMENT_ROUTES = ["/api/pay", "/api/checkout/create", "/api/notify-vendor"];

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  const isPaymentRoute = PAYMENT_ROUTES.some(
    (r) => path === r || path.startsWith(r + "/")
  );
  if (isPaymentRoute && process.env.PAYMENTS_ENABLED !== "true") {
    return NextResponse.json(
      { error: "Payment execution is disabled in this demo." },
      { status: 503 }
    );
  }
  const isSpendingRoute = SPENDING_ROUTES.some(
    (r) => path === r || path.startsWith(r + "/")
  );
  if (!isSpendingRoute) return NextResponse.next();

  const origin = request.headers.get("origin");
  const host = request.headers.get("host");

  if (origin && host) {
    try {
      if (new URL(origin).host === host) return NextResponse.next();
    } catch {
      /* malformed origin — fall through to block */
    }
  }

  const referer = request.headers.get("referer");
  if (referer && host) {
    try {
      if (new URL(referer).host === host) return NextResponse.next();
    } catch {
      /* malformed referer — fall through to block */
    }
  }

  return NextResponse.json(
    { error: "Direct API access is not permitted." },
    { status: 403 }
  );
}

export const config = {
  matcher: "/api/:path*",
};
