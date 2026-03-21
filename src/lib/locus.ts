import type { LocusExecutionProof } from "./types";
import { LOCUS_API_BASE } from "./constants";

export async function submitPayment(params: {
  to_address: string;
  amount: number;
  memo: string;
}): Promise<LocusExecutionProof> {
  const apiKey = process.env.LOCUS_API_KEY;
  if (!apiKey) throw new Error("LOCUS_API_KEY is not set");

  const res = await fetch(`${LOCUS_API_BASE}/pay/send`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(params),
  });

  const json = await res.json();
  if (!json.success) {
    throw new Error(json.message || `Locus error: HTTP ${res.status}`);
  }

  const d = json.data;
  return {
    transaction_id: d.transaction_id,
    queue_job_id: d.queue_job_id,
    status: d.status,
    from_address: d.from_address,
    to_address: d.to_address,
    amount: d.amount,
    token: d.token,
    ...(d.approval_url ? { approval_url: d.approval_url } : {}),
  };
}

export async function submitEmailPayment(params: {
  email: string;
  amount: number;
  memo: string;
  expires_in_days?: number;
}): Promise<LocusExecutionProof & { escrow_id?: string; recipient_email?: string; expires_at?: string }> {
  const apiKey = process.env.LOCUS_API_KEY;
  if (!apiKey) throw new Error("LOCUS_API_KEY is not set");

  const res = await fetch(`${LOCUS_API_BASE}/pay/send-email`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: params.email,
      amount: params.amount,
      memo: params.memo,
      expires_in_days: params.expires_in_days ?? 30,
    }),
  });

  const json = await res.json();
  if (!json.success) {
    throw new Error(json.message || `Locus email send error: HTTP ${res.status}`);
  }

  const d = json.data;
  return {
    transaction_id: d.transaction_id,
    queue_job_id: d.queue_job_id || "",
    status: d.status,
    from_address: d.from_address || "",
    to_address: d.to_address || "",
    amount: d.amount ?? params.amount,
    token: d.token || "USDC",
    escrow_id: d.escrow_id,
    recipient_email: d.recipient_email,
    expires_at: d.expires_at,
    ...(d.approval_url ? { approval_url: d.approval_url } : {}),
  };
}

export async function getTransactionStatus(
  transactionId: string
): Promise<{ status: string; tx_hash: string | null }> {
  const apiKey = process.env.LOCUS_API_KEY;
  if (!apiKey) throw new Error("LOCUS_API_KEY is not set");

  const res = await fetch(
    `${LOCUS_API_BASE}/pay/transactions/${transactionId}`,
    { headers: { Authorization: `Bearer ${apiKey}` } }
  );

  const json = await res.json();
  if (!json.success) {
    throw new Error(json.message || `Locus error: HTTP ${res.status}`);
  }

  const tx = json.data.transaction ?? json.data;
  return { status: tx.status, tx_hash: tx.tx_hash ?? null };
}
