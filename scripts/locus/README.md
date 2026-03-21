# SpendBound — Locus beta smoke test

Local-only checks against **Base** + **USDC** using the beta API ([Quick Start (Beta)](https://docs.paywithlocus.com/quickstart-beta.md), [skill](https://beta-api.paywithlocus.com/api/skills/skill.md)).

## A. File structure

```text
scripts/locus/
  README.md          ← this file (how to run, env, success criteria)
  smoke.mjs          ← register → poll status → balance → optional pay → poll tx
output/              ← created at runtime; full JSON captures (gitignored)
```

## B. Environment variables

| Variable | Required | Purpose |
|----------|----------|---------|
| `LOCUS_API_BASE_URL` | No | Default `https://beta-api.paywithlocus.com/api` |
| `LOCUS_API_KEY` | For re-runs | Bearer token from a prior register or dashboard |
| `LOCUS_SMOKE_REGISTER` | No | Set to `1` to call `POST /register` even if `LOCUS_API_KEY` is set |
| `LOCUS_REGISTER_NAME` | No | Agent name for register (default `SpendBound Smoke`) |
| `LOCUS_REGISTER_EMAIL` | No | Optional email on register payload |
| `LOCUS_PAY_TO_ADDRESS` | For pay step | Base `0x…` recipient for `POST /api/pay/send` |
| `LOCUS_PAY_AMOUNT_USDC` | No | Default `0.01` |
| `LOCUS_PAY_MEMO` | No | Default `SpendBound smoke test` |
| `LOCUS_STATUS_POLL_MS` | No | Default `2000` |
| `LOCUS_STATUS_MAX_ATTEMPTS` | No | Default `45` (~90s) |

**After a successful register**, persist at least:

- `LOCUS_API_KEY` — normal runtime auth (**Bearer**).
- `LOCUS_API_BASE_URL` — beta base URL.

**Recovery / linkage (not for routine server calls):**

- `LOCUS_OWNER_PRIVATE_KEY` — shown once at register; treat like a seed/recovery secret.
- `LOCUS_OWNER_ADDRESS` — owner identity from register (distinct from smart wallet; see balance/status for spend address).

**Convenience (optional in app code):**

- `LOCUS_WALLET_ID` — from register `data.walletId`.

## C. Scripts

- `smoke.mjs` — single entrypoint for the flow below.

## D. Commands (local)

From the **repository root**:

```bash
# 1) First run (register + poll + balance; pay only if recipient is set)
set -a && source .env.local 2>/dev/null; set +a
export LOCUS_PAY_TO_ADDRESS="0xYourBaseRecipient..."
node scripts/locus/smoke.mjs
```

On macOS with a typical shell, if `source .env.local` fails (comments / non-export lines), either export vars manually or use:

```bash
export LOCUS_API_BASE_URL="https://beta-api.paywithlocus.com/api"
export LOCUS_PAY_TO_ADDRESS="0x..."
node scripts/locus/smoke.mjs
```

Re-run **without** re-registering (uses existing key from env):

```bash
set -a && source .env.local; set +a
node scripts/locus/smoke.mjs
```

Force a **new** registration (new API key):

```bash
export LOCUS_SMOKE_REGISTER=1
node scripts/locus/smoke.mjs
```

## E. What you must provide manually

1. **Network access** to `beta-api.paywithlocus.com`.
2. For **`POST /api/register`**: nothing else (optional name/email via env). Rate limit: **5 registrations / IP / hour** (per Locus beta docs).
3. For the **tiny USDC payment**: a **Base USDC recipient** `LOCUS_PAY_TO_ADDRESS` you control or can accept test funds, and enough **USDC on Base** in the Locus smart wallet (fund via dashboard or bridge; see Locus credits docs if needed).
4. If policy requires it: approval in dashboard when `POST /api/pay/send` returns `PENDING_APPROVAL` and an `approval_url` (skill).

## F. What success looks like

1. **Register** returns `success: true` and `data` includes `apiKey`, `ownerPrivateKey`, `ownerAddress`, `walletId`, `walletStatus`, `statusUrl`, `claimUrl`, `defaults` (as in beta quickstart).
2. **Status** polling ends with wallet ready: `GET /api/status` shows deployment settled (typically `walletStatus` → `deployed`; full body is printed and saved).
3. **Balance** returns `200` with `success: true` and a USDC balance / wallet address in `data`.
4. **Pay** returns **`202`** (accepted) with `data` containing at least the execution reference fields (see skill): `transaction_id`, `queue_job_id`, `status`, `from_address`, `to_address`, `amount`, `token` (`USDC`). There may be **no `tx_hash` yet** — `QUEUED` is normal; optional follow-up `GET /api/pay/transactions/:id` may show progression.
5. **Artifacts**: under `scripts/locus/output/`, a timestamped JSON file with raw payloads for your PRD/proof modeling.

**Not required for smoke success:** immediate on-chain confirmation in the first response; SpendBound’s product policy layer will sit above this rail.

---

## First command to run

```bash
cd /path/to/spendbound && node scripts/locus/smoke.mjs
```

Set `LOCUS_PAY_TO_ADDRESS` (and load `LOCUS_API_KEY` from `.env.local` after first register) for a full pass including payment.
