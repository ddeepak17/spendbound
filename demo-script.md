# SpendBound — Demo Script (2–3 minutes)

## Opening (15 seconds)

> "The problem isn't whether an agent can pay — it's whether it pays only when it should."
>
> SpendBound is the guardrail and receipt layer for agentic vendor payments. An AI agent reads invoices, a policy engine decides what's allowed, and Locus executes the approved payments on Base.

---

## 1. Show the policy (15 seconds)

Point to the Treasury Policy card.

> "Here's the treasury policy. One approved vendor, Base chain, USDC only, vendor-services category. Two spending thresholds: a 5 USDC auto-pay cap and a 25 USDC approval limit. Below the cap, the agent pays autonomously. Between the cap and the limit, a human must approve. Above the limit, blocked."

---

## 2. Approved flow — fully autonomous agent (45 seconds)

Click **Try $3 · auto-pay** sample, then click **Process with Agent**.

Point to the pipeline stepper as it progresses: Parse → Evaluate → Execute.

> "One click. Watch the pipeline — the agent reads the invoice through the Locus AI marketplace, evaluates it against treasury policy, and since all six rules pass, it auto-submits the payment to Locus. No second click needed."

Wait for the receipt to appear.

> "3 USDC, real USDC payment on Base, not a mock. The agent decided and executed autonomously."

Point to the Execution Receipt.

> "Transaction ID, queue job ID, status, from and to addresses, amount, token. This is the proof artifact — cryptographic evidence of what the agent did."

Optional: click refresh to show lifecycle polling.

---

## 3. Approval-required flow — human-in-the-loop (45 seconds)

Click **New Request**. Click **Try $10 · needs approval** sample, then **Process with Agent**.

> "10 USDC — same vendor, same everything, but above the auto-pay cap. Watch the pipeline — Parse, Evaluate… and it stops. The agent read the invoice and evaluated policy, but the Execute step never activates. Five rules pass, but the amount exceeds the cap. APPROVAL REQUIRED."

Click **Approve via Locus Checkout**.

> "SpendBound creates a Locus Checkout session and embeds it. The human operator reviews and explicitly authorizes the payment. The agent submitted the request — a human has to approve it."

If Checkout completes: point to the CONFIRMED receipt.

If Checkout is unavailable: click **Or submit directly via Locus** to show the fallback.

---

## 4. Blocked flow (30 seconds)

Click **New Request**. Click **Try $50 · blocked** sample, then **Process with Agent**.

> "50 USDC — exceeds the 25 USDC approval limit. The pipeline stops at Evaluate. BLOCKED. No payment submitted. The policy engine stopped this before it reached Locus."

---

## 5. Show session history (10 seconds)

Scroll to the bottom. Point to the Session History panel.

> "Three decisions processed this session: one approved, one approval required, one blocked. Every decision is logged with vendor, amount, outcome, and timestamp."

---

## 6. Close (15 seconds)

> "Four Locus capabilities in one product. The agent reads invoices through Locus AI. Auto-pay for routine spending, human approval via Locus Checkout for larger payments, hard block for policy violations. Every decision gets a receipt. That's SpendBound."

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

- "One click — the agent reads, evaluates, and executes. No second click needed."
- "Every dollar flows through Locus twice — once for the intelligence, once for the payment."
- "Below the cap, auto-pay. Above the cap, human approval. Above the limit, blocked."
- "Four Locus capabilities in one product."
- "This is real USDC on Base, not a mock."
- "Three decisions processed, all logged."
