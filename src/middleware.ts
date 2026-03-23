import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const SPENDING_ROUTES = [
  "/api/pay",
  "/api/parse-invoice",
  "/api/checkout/create",
  "/api/verify-vendor",
];

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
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
