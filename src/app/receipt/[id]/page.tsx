import { LOCUS_API_BASE } from "@/lib/constants";
import { truncateAddress } from "@/lib/utils";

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
  CONFIRMED: "bg-emerald-100 text-emerald-700",
  PROCESSING: "bg-blue-100 text-blue-700",
  QUEUED: "bg-amber-100 text-amber-700",
  PENDING: "bg-amber-100 text-amber-700",
  FAILED: "bg-red-100 text-red-700",
};

export default async function ReceiptPage({
  params,
}: {
  params: { id: string };
}) {
  const tx = await fetchTransaction(params.id);

  if (!tx) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-2">
          <h1 className="text-lg font-semibold">Receipt not found</h1>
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
    <main className="min-h-screen">
      <header className="border-b bg-card">
        <div className="mx-auto max-w-lg px-6 py-6">
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold tracking-[-0.02em]">
              SpendBound
            </h1>
            <span className="text-[10px] font-mono text-muted-foreground">
              Vendor Receipt
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-lg px-6 py-8">
        <div className="rounded-lg border bg-card overflow-hidden">
          <div className="h-[2px] bg-gradient-to-r from-foreground/20 via-foreground/8 to-foreground/20" />

          <div className="p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                Payment Receipt
              </h2>
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${statusClass}`}
              >
                {tx.status}
              </span>
            </div>

            <div className="text-center py-4 border-y border-dashed">
              <p className="text-3xl font-bold tracking-tight">
                {tx.amount_usdc} USDC
              </p>
              {tx.memo && (
                <p className="text-sm text-muted-foreground mt-1">{tx.memo}</p>
              )}
            </div>

            <dl className="space-y-3 text-sm">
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
                      className="text-blue-600 hover:underline font-mono text-xs"
                    >
                      View on BaseScan →
                    </a>
                  }
                />
              )}
            </dl>
          </div>

          <div className="border-t bg-muted/30 px-6 py-3 flex items-center justify-between">
            <span className="text-[10px] text-muted-foreground/50">
              Processed by SpendBound agent
            </span>
            <a
              href="https://paywithlocus.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-[10px] text-muted-foreground/50 hover:text-muted-foreground transition-colors"
            >
              <span className="inline-block h-1 w-1 rounded-full bg-emerald-400" />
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
      <dt className="text-muted-foreground shrink-0">{label}</dt>
      <dd className={`text-right truncate ${mono ? "font-mono text-xs" : ""}`}>
        {value}
      </dd>
    </div>
  );
}
