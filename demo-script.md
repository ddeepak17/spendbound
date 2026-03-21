# SpendBound — Demo Script (2–3 minutes)

## Opening (15 seconds)

> "The problem isn't whether an agent can pay — it's whether it pays only when it should."
>
> SpendBound is the guardrail and receipt layer for agentic vendor payments. An AI agent reads invoices, a policy engine decides what's allowed, and Locus executes the approved payments on Base.

---

## 1. Show the policy (15 seconds)

Point to the Treasury Policy card.

> "Here's the treasury policy. One approved vendor, Base chain, USDC only, vendor-services category. Two spending thresholds: a 1 USDC auto-pay cap and a 5 USDC approval limit. Below the cap, the agent pays autonomously. Between the cap and the limit, a human must approve. Above the limit, blocked."

---

## 2. Approved flow — fully autonomous agent (45 seconds)

Click **Try $0.50 · auto-pay** sample, then click **Process with Agent**.

Point to the pipeline stepper as it progresses: Parse → Verify → Evaluate → Execute → Notify.

> "One click. Watch the five-stage pipeline — the agent parses the invoice through Locus AI, verifies the vendor exists via Locus Exa search, evaluates it against treasury policy, and since all six rules pass, it auto-submits the payment to Locus, then sends a confirmation email to the vendor via Locus Resend. Every decision is also logged to Locus for auditability."

Wait for the receipt to appear.

> "Half a dollar of real USDC on Base, not a mock. Demo amounts are small to keep it affordable — the policy engine works at any scale. The agent decided, executed, and notified — autonomously."

Point to the Execution Receipt.

> "Transaction ID, queue job ID, status, from and to addresses, amount, token. This is the proof artifact — cryptographic evidence of what the agent did."

Optional: click refresh to show lifecycle polling.

---

## 3. Approval-required flow — human-in-the-loop (45 seconds)

Click **New Request**. Click **Try $2 · needs approval** sample, then **Process with Agent**.

> "2 USDC — same vendor, same everything, but above the auto-pay cap. Watch the pipeline — Parse, Verify, Evaluate… and it stops. The agent read the invoice, verified the vendor, and evaluated policy, but the Execute step never activates. Five rules pass, but the amount exceeds the cap. APPROVAL REQUIRED. The decision is still logged to Locus."

Click **Approve via Locus Checkout**.

> "SpendBound creates a Locus Checkout session and embeds it. The human operator reviews and explicitly authorizes the payment. The agent submitted the request — a human has to approve it."

If Checkout completes: point to the CONFIRMED receipt.

If Checkout is unavailable: click **Or submit directly via Locus** to show the fallback.

---

## 4. Blocked flow (30 seconds)

Click **New Request**. Click **Try $10 · blocked** sample, then **Process with Agent**.

> "10 USDC — exceeds the 5 USDC approval limit. The pipeline stops at Evaluate. BLOCKED. No payment submitted. The policy engine stopped this before it reached Locus. But the decision reasoning is still logged to Locus for the audit trail."

---

## 5. Show session history (10 seconds)

Scroll to the bottom. Point to the Session History panel.

> "Three decisions processed this session: one approved, one approval required, one blocked. Every decision is logged with vendor, amount, outcome, and timestamp."

---

## 6. Close (15 seconds)

> "Eight Locus capabilities chained in one agent flow. The agent parses invoices through Locus AI, verifies vendors via Locus Exa, auto-pays via Locus wallets or email escrow, gets human approval via Locus Checkout, notifies vendors via Locus Resend with a receipt link, and logs every decision to Locus for auditability. The vendor gets a receipt page with live payment status. One click, five pipeline stages, eight APIs. That's SpendBound."

---

## Timing

| Section | Duration |
|---------|----------|
| Opening | ~15s |
| Policy | ~15s |
| Approved (one-click) | ~45s |
| Approval required | ~45s |
| Blocked | ~30s |
| Session history | ~10s |
| Close | ~15s |
| **Total** | **~2:55** |

If time is tight, skip the approval-required Checkout wait and use the direct fallback.

## Fallback strategy

- If the Locus wrapped API (agent parsing) fails, the form can be filled manually — the demo presets still work.
- If the live Locus payment fails, the app uses a captured real execution receipt. Policy evaluation always runs live.
- If Checkout is slow or unavailable, click "Or submit directly via Locus."
- The blocked flow has no external dependency — it always works.

## Key phrases

- "One click — the agent parses, verifies, evaluates, executes, and notifies. Five stages, fully autonomous."
- "Every dollar flows through Locus — for the AI, for the verification, for the payment, and for the notification."
- "Below the cap, auto-pay. Above the cap, human approval. Above the limit, blocked."
- "Eight Locus capabilities chained in one agent flow."
- "This is real USDC on Base, not a mock."
- "Three decisions processed, all logged to Locus."
- "The agent doesn't just pay — it verifies the vendor, decides if it should pay, and notifies the vendor when it does."
