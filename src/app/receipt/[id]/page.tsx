import { LOCUS_API_BASE } from "@/lib/constants";
import { truncateAddress } from "@/lib/utils";
import { ReceiptHeroBackground } from "@/components/receipt-header";

interface Transaction {
  id: string;
  status: string;
  amount_usdc: string;
  memo: string;
  to_address: string;
  from_address?: string;
  recipient_email?: string | null;
  tx_hash?: string | null;
  created_at: string;
  category?: string;
}

async function fetchTransaction(id: string): Promise<Transaction | null> {
  const apiKey = process.env.LOCUS_API_KEY;
  if (!apiKey) return null;

  try {
    const res = await fetch(`${LOCUS_API_BASE}/pay/transactions/${id}`, {
      headers: { Authorization: `Bearer ${apiKey}` },
      next: { revalidate: 30 },
    });
    const json = await res.json();
    if (!json.success) return null;
    return json.data.transaction ?? json.data;
  } catch {
    return null;
  }
}

const STATUS_COLORS: Record<string, string> = {
  CONFIRMED: "bg-emerald-500/15 text-emerald-400",
  PROCESSING: "bg-blue-500/15 text-blue-400",
  QUEUED: "bg-amber-500/15 text-amber-400",
  PENDING: "bg-amber-500/15 text-amber-400",
  FAILED: "bg-red-500/15 text-red-400",
};

export default async function ReceiptPage({
  params,
}: {
  params: { id: string };
}) {
  const tx = await fetchTransaction(params.id);

  if (!tx) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center px-4 sm:px-6">
        <div className="text-center space-y-2 max-w-md">
          <h1 className="text-lg font-semibold tracking-tight">Receipt not found</h1>
          <p className="text-sm text-muted-foreground">
            This transaction ID could not be located.
          </p>
        </div>
      </main>
    );
  }

  const statusClass =
    STATUS_COLORS[tx.status] || "bg-muted text-muted-foreground";

  return (
    <main className="min-h-screen bg-background">
      <header className="relative border-b border-border overflow-hidden bg-background">
        <ReceiptHeroBackground />
        <div className="relative mx-auto max-w-lg px-4 sm:px-6 py-5">
          <div className="flex items-baseline gap-2 flex-wrap">
            <h1 className="text-lg font-bold tracking-[-0.02em] text-foreground">
              SpendBound
            </h1>
            <span className="text-[11px] font-mono tracking-wide text-muted-foreground">
              Vendor Receipt
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-lg px-4 sm:px-6 py-6 sm:py-8">
        <div className="rounded-lg border bg-card text-card-foreground overflow-hidden shadow-[0_1px_2px_0_rgb(0_0_0/0.03),0_1px_1px_-1px_rgb(0_0_0/0.03)]">
          <div className="h-[2px] bg-gradient-to-r from-emerald-500/25 via-emerald-400/35 to-emerald-500/25" />

          <div className="p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[13px] font-semibold uppercase tracking-wide text-muted-foreground">
                Payment Receipt
              </h2>
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${statusClass}`}
              >
                {tx.status}
              </span>
            </div>

            <div className="text-center py-4 border-y border-dashed border-border">
              <p className="text-3xl font-bold tracking-tight tabular-nums">
                {tx.amount_usdc} USDC
              </p>
              {tx.memo && (
                <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
                  {tx.memo}
                </p>
              )}
            </div>

            <dl className="space-y-3.5 text-sm">
              <Row label="Transaction ID" value={tx.id} mono />
              <Row label="Status" value={tx.status} />
              <Row
                label="Date"
                value={new Date(tx.created_at).toLocaleString()}
              />
              {tx.from_address && (
                <Row
                  label="From"
                  value={truncateAddress(tx.from_address)}
                  mono
                />
              )}
              <Row
                label="To"
                value={truncateAddress(tx.to_address)}
                mono
              />
              {tx.recipient_email && (
                <Row label="Recipient email" value={tx.recipient_email} />
              )}
              {tx.tx_hash && (
                <Row
                  label="On-chain"
                  value={
                    <a
                      href={`https://basescan.org/tx/${tx.tx_hash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-400/90 hover:text-emerald-400 underline-offset-2 hover:underline font-mono text-xs"
                    >
                      View on BaseScan →
                    </a>
                  }
                />
              )}
            </dl>
          </div>

          <div className="border-t border-border bg-muted/20 px-6 py-3.5 flex items-center justify-between gap-4">
            <span className="text-[11px] text-muted-foreground">
              Processed by SpendBound agent
            </span>
            <a
              href="https://paywithlocus.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 shrink-0 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
            >
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Powered by Locus
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}

function Row({
  label,
  value,
  mono,
}: {
  label: string;
  value: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-xs text-muted-foreground shrink-0">{label}</dt>
      <dd
        className={`text-right truncate text-foreground/95 ${mono ? "font-mono text-xs" : ""}`}
      >
        {value}
      </dd>
    </div>
  );
}
