# TASKS.md

## 1. Rules / constraints

### Hard rules
- [ ] Keep the product exactly scoped to **SpendBound**
- [ ] Optimize for **Locus** first, **Agents that Pay** second, **Open Track** as upside
- [ ] Build **one real working flow**, not a broad platform
- [ ] Treat **Locus smoke test as the first priority before almost everything else**
- [ ] Assume **QUEUED** is a valid initial success state
- [ ] Do **not** assume an immediate tx hash
- [ ] Treat Locus proof artifacts as the primary execution proof:
  - [ ] `transaction_id`
  - [ ] `queue_job_id`
  - [ ] `status`
  - [ ] `from_address`
  - [ ] `to_address`
  - [ ] `amount`
  - [ ] `token`
- [ ] Keep the “agent” layer extremely light:
  - [ ] structured form input first
  - [ ] deterministic policy engine
  - [ ] clear decision logs
  - [ ] raw text parsing optional only
- [ ] No auth
- [ ] No login
- [ ] No wallet connect unless absolutely required
- [ ] No chat UI
- [ ] No OCR rabbit hole
- [ ] No orchestration framework
- [ ] No custom smart contract
- [ ] No extra sponsor integrations unless basically free
- [ ] No generalized treasury features
- [ ] Supabase is optional and only comes **after** payment path works

### Product reminder
- [ ] SpendBound is the **guardrail and receipt layer for agentic vendor payments**
- [ ] It is **not** a general treasury platform
- [ ] It is **not** a chat app
- [ ] It is **not** a broad AI treasury copilot

---

## 2. External setup

### Project and environment
- [ ] Create repo / project workspace
- [ ] Initialize Next.js 14 app with TypeScript
- [ ] Add Tailwind
- [ ] Add shadcn/ui
- [ ] Create `.env.local`
- [ ] Create `README.md`
- [ ] Create `TASKS.md`
- [ ] Create `demo-script.md`

### Environment variables
- [ ] Add placeholder env vars for Locus credentials and config
- [ ] Add Base / token config env vars if needed
- [ ] Add a clear `example.env` or env section in README

### Demo-safe addresses
- [ ] Choose a real demo-safe vendor address you control or trust
- [ ] Choose a real sender / owner setup you control
- [ ] Verify the approved and blocked flows can use these safely
- [ ] Remove all placeholder addresses from actual implementation

---

## 3. Locus smoke test

### Absolute first priority
- [ ] Read the exact Locus flow needed for registration + payment submission
- [ ] Create `scripts/smoke-locus.ts`
- [ ] Register agent / wallet with Locus
- [ ] Save and verify:
  - [ ] `apiKey`
  - [ ] `walletId`
  - [ ] `ownerAddress`
  - [ ] `ownerPrivateKey`
- [ ] Poll until the wallet/agent is fully deployed
- [ ] Confirm deployed state before trying any send
- [ ] Check wallet deployment / readiness
- [ ] Check Locus-reported USDC balance
- [ ] Confirm there is enough Base gas / sponsored gas path for payment execution
- [ ] Fund wallet or sponsored path as needed
- [ ] Fund USDC if needed
- [ ] Send one tiny real USDC payment on Base
- [ ] Capture the exact returned proof artifact from `/api/pay/send`
- [ ] Save the exact returned fields for reference:
  - [ ] `transaction_id`
  - [ ] `queue_job_id`
  - [ ] `status`
  - [ ] `from_address`
  - [ ] `to_address`
  - [ ] `amount`
  - [ ] `token`
- [ ] Verify whether the initial status is `QUEUED`, `PENDING_APPROVAL`, or similar
- [ ] Verify that immediate tx hash is **not required** for the product to count as working
- [ ] Save one successful real response payload for demo fallback
- [ ] Document the real Locus response shape in `README.md`

### Smoke test decision gate
- [ ] Do **not** move into full app build until one tiny payment submission works
- [ ] If smoke test fails, keep working the smoke test before building more product

---

## 4. Local demo data

### Seed data before DB
- [ ] Create `lib/demo-data.ts`
- [ ] Add one active policy object
- [ ] Add one approved request object
- [ ] Add one blocked request object
- [ ] Keep demo data local until payment path is proven

### Policy seed
- [ ] Approved vendor address
- [ ] Chain = `Base`
- [ ] Asset = `USDC`
- [ ] Category = `vendor-services`
- [ ] Auto-pay cap = `200`

### Approved request seed
- [ ] Vendor name
- [ ] Trusted recipient address
- [ ] Amount = `120`
- [ ] Asset = `USDC`
- [ ] Chain = `Base`
- [ ] Category = `vendor-services`
- [ ] Memo = realistic vendor payment

### Blocked request seed
- [ ] Same trusted recipient address
- [ ] Amount = `600`
- [ ] Asset = `USDC`
- [ ] Chain = `Base`
- [ ] Category = `vendor-services`
- [ ] Memo = realistic vendor payment
- [ ] Block reason = amount exceeds cap

---

## 5. Core logic

### Types
- [ ] Define `TreasuryPolicy` type
- [ ] Define `PaymentRequestInput` type
- [ ] Define `NormalizedPaymentRequest` type
- [ ] Define `PolicyDecision` type
- [ ] Define `ExecutionReceipt` type
- [ ] Define `DecisionLogEntry` type

### Parser / normalization
- [ ] Create `lib/parser.ts`
- [ ] Normalize chain casing
- [ ] Normalize asset casing
- [ ] Normalize address formatting
- [ ] Coerce amount to number
- [ ] Fill sensible defaults:
  - [ ] chain defaults to Base
  - [ ] asset defaults to USDC
  - [ ] category defaults to vendor-services
- [ ] Keep raw text parsing optional only
- [ ] Ensure structured form input is the main path

### Policy engine
- [ ] Create `lib/policy-engine.ts`
- [ ] Implement deterministic checks:
  - [ ] chain is Base
  - [ ] asset is USDC
  - [ ] recipient is approved
  - [ ] category is vendor-services
  - [ ] amount <= cap
- [ ] Return `APPROVED` or `BLOCKED`
- [ ] Return one concise reason
- [ ] Return checklist booleans for each rule
- [ ] Return matched rule or violated rule

### Decision logs
- [ ] Create `lib/decision-log.ts`
- [ ] Log request received
- [ ] Log normalized request
- [ ] Log policy evaluation
- [ ] Log approved or blocked result
- [ ] Log payment submitted or not submitted

### Receipt formatter
- [ ] Create `lib/receipts.ts`
- [ ] Define approved receipt shape around **Locus execution proof**
- [ ] Define blocked receipt shape around **violated rule**
- [ ] Include status fields for approved lifecycle:
  - [ ] `APPROVED_BY_POLICY`
  - [ ] `SUBMITTED_TO_LOCUS`
  - [ ] `QUEUED` or `PENDING_APPROVAL`
  - [ ] optional `COMPLETED` later
- [ ] Treat tx hash as optional later metadata only

---

## 6. UI skeleton

### App shell
- [ ] Create app shell / dashboard page
- [ ] Keep layout simple and premium
- [ ] Avoid extra pages unless necessary

### Main sections
- [ ] Treasury Policy section
- [ ] Payment Request section
- [ ] Decision State section
- [ ] Receipt / Audit Log section

### Policy UI
- [ ] Show approved vendor address
- [ ] Show Base
- [ ] Show USDC
- [ ] Show auto-pay cap
- [ ] Show allowed category

### Payment request UI
- [ ] Build structured form with:
  - [ ] vendor name
  - [ ] recipient address
  - [ ] amount
  - [ ] asset
  - [ ] chain
  - [ ] category
  - [ ] memo
- [ ] Optional raw text input can exist, but not required for demo
- [ ] Add `Evaluate Request` button
- [ ] Add `Submit Payment` button only for approved request

### Decision UI
- [ ] Show large `APPROVED` or `BLOCKED` status
- [ ] Show one-line reason
- [ ] Show rule checklist:
  - [ ] Base chain
  - [ ] USDC
  - [ ] approved vendor
  - [ ] category match
  - [ ] amount under cap

### Receipt / audit UI
- [ ] For approved case, show:
  - [ ] execution status
  - [ ] transaction_id if present
  - [ ] queue_job_id if present
  - [ ] from_address
  - [ ] to_address
  - [ ] amount
  - [ ] token
- [ ] For blocked case, show:
  - [ ] blocked status
  - [ ] violated rule
  - [ ] request summary
- [ ] Add minimal audit log list
- [ ] Use “execution receipt” / “payment submission receipt” wording, not only “tx receipt”

---

## 7. Locus execution path

### Locus wrapper
- [ ] Create `lib/locus.ts`
- [ ] Implement a thin wrapper only
- [ ] Add `submitPayment()` function
- [ ] Add `getPaymentStatus()` function only if needed
- [ ] Do not over-engineer SDK abstractions

### Approved execution flow
- [ ] Only call Locus after policy engine returns `APPROVED`
- [ ] Send real USDC payment on Base
- [ ] Save returned execution reference
- [ ] Map returned response into receipt model
- [ ] Surface `QUEUED` as valid
- [ ] Surface `PENDING_APPROVAL` as valid if returned
- [ ] Surface later `COMPLETED` if available
- [ ] Do not block the MVP on immediate final settlement

### Blocked flow protection
- [ ] Ensure blocked requests never call Locus
- [ ] Ensure blocked requests never create fake execution artifacts
- [ ] Ensure blocked requests only show violated rule + decision log

---

## 8. Approved + blocked flow

### Approved flow
- [ ] Load approved request
- [ ] Evaluate request
- [ ] Confirm all checks pass
- [ ] Submit payment via Locus
- [ ] Show execution receipt
- [ ] Show lifecycle status
- [ ] Show decision log

### Blocked flow
- [ ] Load blocked request
- [ ] Evaluate request
- [ ] Confirm amount check fails
- [ ] Show blocked state
- [ ] Show violated rule
- [ ] Confirm no Locus submission happens
- [ ] Show decision log

### Core product truth
- [ ] The product wins if:
  - [ ] one approved request gets submitted correctly
  - [ ] one blocked request is clearly blocked
  - [ ] proof artifact is legible
  - [ ] decision log is legible
  - [ ] app feels real and usable

---

## 9. Persistence

### Only after payment works
- [ ] Do not add DB before Locus path works
- [ ] Add Supabase only if it helps the demo and does not slow execution

### Minimal DB scope
- [ ] Add `policy` table
- [ ] Add `payment_requests` table
- [ ] Add `receipts` table
- [ ] Add only the minimal fields needed for demo

### Persistence tasks
- [ ] Persist active policy
- [ ] Persist approved request
- [ ] Persist blocked request
- [ ] Persist approved Locus execution receipt
- [ ] Persist blocked receipt / violated rule
- [ ] Persist decision logs if useful
- [ ] Stop if DB work starts slowing the core flow

---

## 10. Frontend polish

### Quality bar
- [ ] App should feel premium, minimal, and launchable
- [ ] App should not look like a hacky dashboard
- [ ] Polish only after real flow works

### Visual priorities
- [ ] Strong status badges
- [ ] Clear spacing
- [ ] Readable policy card
- [ ] Clean decision card
- [ ] Trustworthy receipt styling
- [ ] Tight copy everywhere

### Things to avoid
- [ ] No giant sidebar app shell unless it helps
- [ ] No overly dense tables
- [ ] No excessive charts
- [ ] No unnecessary animations
- [ ] No fake AI flair

---

## 11. Demo prep

### Demo data
- [ ] Verify approved request data is correct
- [ ] Verify blocked request data is correct
- [ ] Verify vendor address is real and demo-safe
- [ ] Verify spend cap logic is obvious

### Demo flow
- [ ] Show policy first
- [ ] Show approved request next
- [ ] Evaluate approved request live
- [ ] Submit approved request to Locus live if stable
- [ ] Show returned execution proof artifact
- [ ] Show current status even if `QUEUED`
- [ ] Then show blocked request
- [ ] Evaluate blocked request live
- [ ] Show violated rule clearly
- [ ] End with core thesis

### Demo fallback
- [ ] Save one prior real Locus execution response
- [ ] Save one prior real approved receipt in local/demo state
- [ ] Be ready to use fallback artifact if live path is unstable
- [ ] Keep evaluation flow live even in fallback mode

### Demo narration reminders
- [ ] “SpendBound is the guardrail and receipt layer for agentic vendor payments.”
- [ ] “The problem is not whether an agent can pay. The problem is whether it can pay only when it should.”
- [ ] “The app-level policy engine decides whether a payment should be submitted.”
- [ ] “Locus provides the payment rail, spend controls, and auditability underneath.”

---

## 12. Submission assets

### README
- [ ] Add one-line pitch
- [ ] Add product framing
- [ ] Add architecture summary
- [ ] Add track alignment section
- [ ] Add setup instructions
- [ ] Add demo flow section
- [ ] Add known limitations
- [ ] Add exact strategic sentence:
  - [ ] “We are intentionally optimizing for the Locus track and Agents that Pay, with Open Track as secondary upside, rather than diluting the build across multiple sponsor tracks.”

### Demo assets
- [ ] Prepare screenshots
- [ ] Prepare architecture diagram
- [ ] Prepare short demo outline
- [ ] Prepare fallback screenshot / receipt artifact
- [ ] Prepare repository cleanup pass

### Submission copy
- [ ] Explain approved flow in one paragraph
- [ ] Explain blocked flow in one paragraph
- [ ] Explain why Locus is core
- [ ] Explain why this fits Agents that Pay
- [ ] Explain why this is not a general treasury platform

---

## 13. Locked decisions

- [ ] Base only
- [ ] USDC only
- [ ] Locus is core
- [ ] One policy
- [ ] One approved flow
- [ ] One blocked flow
- [ ] Structured form input is primary
- [ ] Raw text parsing is optional only
- [ ] App-level deterministic policy engine
- [ ] Locus-native payment rail underneath
- [ ] No auth
- [ ] No login
- [ ] No wallet connect unless required
- [ ] No custom smart contract
- [ ] No chat UI
- [ ] No OCR rabbit hole
- [ ] No generalized treasury features
- [ ] No extra sponsor integrations unless free
- [ ] Supabase only after payment path works
- [ ] `QUEUED` is a valid initial success state
- [ ] Immediate tx hash is not assumed

---

## 14. Done definition

### Product is done when all are true
- [ ] One active policy exists and is visible in UI
- [ ] One approved request exists and evaluates to `APPROVED`
- [ ] One blocked request exists and evaluates to `BLOCKED`
- [ ] Approved request is submitted through Locus successfully
- [ ] Approved request returns a real Locus execution proof artifact or execution reference
- [ ] Approved receipt shows real fields like transaction_id / queue_job_id / status when available
- [ ] Blocked request clearly never submits to Locus
- [ ] Blocked receipt clearly shows violated rule
- [ ] Decision log is human-readable for both cases
- [ ] UI makes approved vs blocked obvious within seconds
- [ ] App feels real and usable, not fake or overbuilt
- [ ] README explains the product clearly
- [ ] Demo can be delivered cleanly in 2–3 minutes

### Final win condition reminder
- [ ] One approved request gets submitted correctly
- [ ] One blocked request is clearly blocked
- [ ] The proof artifact and decision log are legible
- [ ] The app feels real and usable
