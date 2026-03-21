## 1. Product overview

**Product:** SpendBound

**One-line pitch:**  
SpendBound lets small crypto teams auto-pay approved USDC vendor invoices on Base with an agent that only executes within treasury policy and proves every decision with a receipt.

**Product framing:**  
SpendBound is the **guardrail and receipt layer for agentic vendor payments**.

It is:
- a narrow payment-control product
- a policy enforcement layer
- a proof/receipt layer for agentic payments

It is not:
- a general treasury platform
- an AI treasury copilot
- a multi-track sponsor mashup

**What we are building for the hackathon:**  
A tight MVP that demonstrates one thing clearly: an agent can handle vendor payments **only within hard rules**, and both the approved and blocked outcomes are visible and auditable.

---

## 2. Problem

Small crypto-native teams and DAOs often have recurring vendor payments, but letting an agent pay on their behalf creates a trust problem.

The user needs:
- hard spending boundaries
- deterministic approval/block logic
- clear proof of what happened
- a system that feels real, not hand-wavy

Current agent demos often show what an agent **can** do with money, but not what makes it safe enough to trust with money.

The problem is not whether an agent can pay. The problem is whether it can pay only when it should. SpendBound solves that by enforcing treasury policy before execution and showing a receipt or block reason afterward.

---

## 3. Target user

**Primary user:**  
Ops lead at a small crypto team or DAO who pays recurring vendors in USDC on Base.

**User profile:**  
- manages vendor payments
- wants to automate routine requests
- needs spending limits and guardrails
- cares about clear auditability
- does not want broad treasury software
- wants one simple system that either pays or blocks based on policy

---

## 4. Goals

### Primary goals
- Build a working **Locus-powered vendor payment flow** on Base in USDC
- Show a clear **approved payment** case
- Show a clear **blocked payment** case
- Make the policy logic obvious to judges
- Show a **Locus execution proof artifact** for the approved case
- Make the product feel real and usable

### Secondary goals
- Be legible for Open Track as a coherent, focused agentic payments product
- Have a frontend that feels premium enough for demo/judging

### Product goals
- One crisp flow
- One policy
- One approved request
- One blocked request
- No fluff
- No platform sprawl

---

## 5. Non-goals

These are explicitly out of scope for the hackathon MVP:

- general treasury management
- portfolio dashboards
- multi-user permissions
- multi-sig workflows
- auth/login
- wallet connect UX unless absolutely required
- chat-style AI interface
- complex LLM orchestration
- OCR-heavy invoice ingestion
- privacy-preserving infra beyond basic server-side handling
- Uniswap integration
- MetaMask delegation integration
- agents that cooperate / escrow flows
- agents that keep secrets as a core theme
- custom smart contracts
- multi-chain support
- vendor analytics
- notifications
- accounting software integrations

If something does not directly improve the approved + blocked flow, it should be cut.

---

## 6. Core user flow

1. User configures a treasury policy
2. User submits a vendor payment request through structured form input
3. System normalizes the request
4. System evaluates the request against the treasury policy
5. If all policy checks pass:
   - request is approved by the app-level policy engine
   - payment is submitted to Locus for execution in USDC on Base
   - the UI shows a Locus execution reference and current status
6. If any policy check fails:
   - request is blocked by the app-level policy engine
   - violated rule is shown
   - no payment is submitted to Locus
7. In both cases:
   - a clear decision log explains the outcome

This is the product.

---

## 7. MVP scope

### Locked MVP
- one policy
- one approved request
- one blocked request
- one real USDC payment submitted on Base via Locus
- one Locus execution proof artifact
- one clear decision log

### Policy rules
- approved vendor address
- chain must be Base
- asset must be USDC
- category must be `vendor-services`
- amount must be less than or equal to auto-pay cap

### Approved demo case
- approved vendor
- 120 USDC
- Base
- USDC
- vendor-services
- should submit to Locus and show execution proof/status

### Blocked demo case
- same trusted vendor
- 600 USDC
- Base
- USDC
- vendor-services
- blocks because amount exceeds cap

### MVP boundary
The MVP is complete when:
- the approved case is accepted by the policy engine and submitted to Locus
- the UI shows a valid Locus proof artifact / execution reference
- the blocked case clearly does not execute
- both outcomes are understandable in under 10 seconds

---

## 8. Functional requirements

### A. Policy management
The system must allow one active treasury policy with:
- approved vendor address
- allowed chain
- allowed asset
- allowed category
- maximum auto-pay amount

### B. Payment request input
The system must support structured request input with:
- vendor name
- recipient address
- amount
- asset
- chain
- category
- memo

Optional:
- raw text field for secondary parsing support

Structured form input is the primary path. The demo must not depend on raw text parsing.

### C. Request normalization
The system must normalize:
- chain casing
- asset casing
- address formatting
- amount type
- default values when appropriate

### D. Policy evaluation
The system must check, in a deterministic way:
- chain is Base
- asset is USDC
- recipient is approved
- category is vendor-services
- amount is within cap

### E. Decision output
The system must return:
- `APPROVED` or `BLOCKED`
- concise reason
- checklist of passed/failed rules
- matched or violated rule

### F. Payment execution
For approved requests, the system must:
- submit one real USDC payment on Base via Locus
- store and display the returned Locus execution reference
- support an initial status such as `SUBMITTED`, `QUEUED`, or `PENDING_APPROVAL`
- treat blockchain tx hash as optional, later-stage metadata if Locus eventually exposes it

### G. Block behavior
For blocked requests, the system must:
- not execute any payment
- not submit the request to Locus
- show the violated rule clearly

### H. Receipt / decision log
The system must show:
- request outcome
- amount
- recipient
- time
- reason
- Locus proof artifact / execution reference for approved case
- current lifecycle status for approved case
- violated rule for blocked case

### I. Lifecycle support
The approved path must support a real-world payment lifecycle:
- `APPROVED_BY_POLICY`
- `SUBMITTED_TO_LOCUS`
- `QUEUED` or `PENDING_APPROVAL` if returned by Locus
- `COMPLETED` later if a final status becomes available

The MVP does not require full final settlement in the initial response. It requires a real Locus submission plus a visible execution reference and status.

---

## 9. UX/UI principles

### Core UI principles
- premium, minimal, launchable
- obvious status states
- fast judge comprehension
- no clutter
- no extra pages unless necessary

### UX priorities
1. approved vs blocked must be visually obvious
2. rules checklist must be immediately readable
3. receipt must feel trustworthy even before final settlement
4. the app should look like a real product, not a toy dashboard
5. the UI should support the story, not become the story

### Design principles
- use clean spacing
- use strong status badges
- keep copy short and precise
- show only the fields and logic that matter
- use one dashboard with clear sections rather than many pages
- avoid over-explaining “AI”

### Main screens / sections
- Treasury Policy
- Payment Request
- Decision State
- Receipt / Audit Log

### Receipt language
The approved receipt should be described as an **execution receipt** or **payment submission receipt**, not strictly as an onchain settlement receipt.

It should prefer:
- transaction ID
- queue job ID
- status
- from address
- to address
- amount
- token

If a tx hash becomes available later, it can be shown as additional metadata, not as the core proof requirement.

---

## 10. Technical approach

### Stack
- Next.js 14
- TypeScript
- Tailwind
- shadcn/ui
- Locus for payment rail
- Supabase later, only after payment path works

### Architecture principles
- keep the agent layer extremely light
- use deterministic logic
- use structured extraction, not complex reasoning
- prioritize real execution over architecture purity
- do not build anything that is not needed for demo success

### Architecture distinction
SpendBound uses an **app-level policy engine** for:
- human-readable decisioning
- request normalization
- deterministic allow/block logic
- clear decision logs

Locus provides the **native payment rail underneath** for:
- Base-native USDC payment submission
- spend controls
- payment lifecycle handling
- auditability and execution references

SpendBound decides **whether a payment should be submitted**.  
Locus handles **how the approved payment moves through the payment rail**.

### Implementation approach
**Phase 1:**  
Get the Locus payment path working first:
- wallet setup
- Base funding
- one tiny USDC payment
- proof artifact / execution reference
- returned status

**Phase 2:**  
Use seeded JSON/local constants for:
- policy
- approved request
- blocked request

**Phase 3:**  
Build:
- parser
- policy engine
- decision logs
- receipt formatter
- minimal frontend

**Phase 4:**  
Add Supabase only if the payment path is already working and persistence helps the demo.

### Technical choices
- no custom smart contracts
- no auth unless required
- no wallet connect UX unless required
- no chat UI
- no OCR
- no orchestration framework
- no webhooks unless absolutely required for this exact path

---

## 11. Track alignment

### Primary targets
- **Locus partner track**
- **Agents that Pay theme**

### Secondary target
- **Open Track**

### Why SpendBound fits
**Locus:**  
SpendBound uses Locus as the core payment rail for Base + USDC vendor payments, with spend controls, payment lifecycle handling, and auditability central to the flow.

**Agents that Pay:**  
SpendBound directly addresses scoped spending, automated payment submission, and proof of what the agent did.

**Open Track:**  
SpendBound is coherent, focused, and aligned with the core hackathon thesis around trustworthy agent execution.

### What we are not targeting strongly
- Uniswap
- MetaMask
- Agents that Keep Secrets
- Agents that Cooperate
- other sponsor tracks unless naturally satisfied

### README / pitch strategy sentence
**We are intentionally optimizing for the Locus track and Agents that Pay, with Open Track as secondary upside, rather than diluting the build across multiple sponsor tracks.**

---

## 12. Risks

### Biggest risks
1. Locus setup friction
2. Base funding issues
3. USDC payment path instability
4. lifecycle ambiguity if the payment is queued or awaiting approval
5. live payment failure during demo
6. wasting time on DB or UI before execution works
7. the product feeling like “just a rules engine” unless the proof flow is polished

### Product risks
- too much platform language
- too much fake AI
- too much UI polish without real execution
- too many integrations
- unclear demo narrative

### Mitigation
- treat Locus smoke test as absolute priority
- keep structured form input as the primary path
- keep persistence non-blocking until payment works
- keep one approved and one blocked path only
- design the receipt around execution references and statuses, not guaranteed immediate settlement
- keep fallback proof from prior real execution if live payment is unstable

---

## 13. Demo plan

### Demo goal
Show that SpendBound is the guardrail and receipt layer for agentic vendor payments.

### Demo sequence
1. Show treasury policy
2. Show approved request
3. Evaluate request against rules
4. Submit real payment via Locus
5. Show Locus execution proof artifact and current status
6. Show blocked request
7. Evaluate request against rules
8. Show violation and no execution
9. End with the core thesis

### Demo message
- one valid request gets approved by policy and submitted to the payment rail
- one invalid request gets blocked before submission
- both outcomes are clearly explained

### Demo constraints
- use real demo-safe addresses you control or trust
- do not rely on placeholder addresses in implementation
- blocked case should fail on amount cap because it is the clearest judge-facing rule

### If live payment fails
Use a previously captured real Locus execution receipt / proof artifact from earlier testing and keep the policy evaluation flow live.

---

## 14. Success criteria

The MVP is successful if all of the following are true:

### Product success
- policy is visible and understandable
- approved request evaluates correctly
- blocked request evaluates correctly
- blocked request never executes
- approved request is submitted through Locus and returns a valid execution reference or proof artifact
- receipt is clear and trustworthy
- decision log is clear and legible
- fallback to a previously verified real proof artifact is fallback-only if the live demo path becomes unstable

### Demo success
- judges understand the product in under 30 seconds
- the approved + blocked comparison is memorable
- the app feels like a real launchable product
- the demo does not depend on explaining extra sponsor integrations

### Hackathon success
- clear Locus alignment
- clear Agents that Pay alignment
- strong Open Track coherence
- no unnecessary scope dilution

---

## 15. Future extensions after the hackathon

These are post-hackathon only, not MVP scope:

- multi-vendor policy sets
- multiple categories and caps
- approval-required intermediate state
- recurring invoice autopay
- vendor trust/reputation enrichment
- multi-user or role-based approvals
- DAO/multi-sig integrations
- richer receipt history and reporting
- privacy-preserving request handling
- delegation-based wallet permissions
- ERP/accounting integrations
- OCR / invoice ingestion
- more advanced agent workflows

### Important note
Future extensions should only happen after the current wedge is proven:
**agentic vendor payments with hard guardrails and clear receipts.**

---

## Locked Decisions

- Base only
- USDC only
- Locus is core
- One approved flow
- One blocked flow
- No auth
- No wallet connect unless required
- No custom smart contract
- No extra sponsor integrations unless free

