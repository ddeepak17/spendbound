#!/usr/bin/env node
/**
 * SpendBound — Locus beta smoke test (register | status | balance | pay).
 * Node 18+. No npm dependencies.
 */

import { mkdirSync, writeFileSync, readFileSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(__dirname, "..", "..");
const OUTPUT_DIR = join(__dirname, "output");

function loadDotEnvLocal() {
  const p = join(REPO_ROOT, ".env.local");
  if (!existsSync(p)) return;
  const raw = readFileSync(p, "utf8");
  for (const line of raw.split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const eq = t.indexOf("=");
    if (eq === -1) continue;
    const k = t.slice(0, eq).trim();
    let v = t.slice(eq + 1).trim();
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1);
    }
    if (process.env[k] === undefined || process.env[k] === "") {
      process.env[k] = v;
    }
  }
}

loadDotEnvLocal();

const BASE = (process.env.LOCUS_API_BASE_URL || "https://beta-api.paywithlocus.com/api").replace(
  /\/$/,
  ""
);
const PAY_TO = (process.env.LOCUS_PAY_TO_ADDRESS || "").trim();
const PAY_AMOUNT = Number(process.env.LOCUS_PAY_AMOUNT_USDC || "0.01");
const PAY_MEMO = process.env.LOCUS_PAY_MEMO || "SpendBound smoke test";
const POLL_MS = Number(process.env.LOCUS_STATUS_POLL_MS || "2000");
const MAX_ATTEMPTS = Number(process.env.LOCUS_STATUS_MAX_ATTEMPTS || "45");
const FORCE_REGISTER = process.env.LOCUS_SMOKE_REGISTER === "1";

const artifacts = {
  meta: { baseUrl: BASE, startedAt: new Date().toISOString() },
  register: null,
  statusPolls: [],
  balance: null,
  paySend: null,
  transactionDetail: null,
};

function logSection(title) {
  console.log("\n" + "=".repeat(64) + `\n${title}\n` + "=".repeat(64));
}

function j(obj) {
  return JSON.stringify(obj, null, 2);
}

async function locusFetch(path, { method = "GET", token, body } = {}) {
  const url = path.startsWith("http") ? path : `${BASE}${path.startsWith("/") ? path : `/${path}`}`;
  const headers = { Accept: "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  const res = await fetch(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { _raw: text };
  }
  return { res, json, url };
}

function extractRegisterFields(data) {
  if (!data || typeof data !== "object") return null;
  const d = data.data ?? data;
  return {
    apiKey: d.apiKey,
    ownerPrivateKey: d.ownerPrivateKey,
    ownerAddress: d.ownerAddress,
    walletId: d.walletId,
    walletStatus: d.walletStatus,
    statusUrl: d.statusUrl,
    claimUrl: d.claimUrl,
    defaults: d.defaults,
  };
}

function printProofShape(label, data) {
  if (!data || typeof data !== "object") return;
  const d = data.data ?? data;
  const proof = {
    transaction_id: d.transaction_id ?? d.transactionId,
    queue_job_id: d.queue_job_id ?? d.queueJobId,
    status: d.status,
    from_address: d.from_address ?? d.fromAddress,
    to_address: d.to_address ?? d.toAddress,
    amount: d.amount,
    token: d.token,
  };
  console.log(`\n[${label}] proof-oriented fields:\n${j(proof)}`);
}

async function main() {
  let apiKey = (process.env.LOCUS_API_KEY || "").trim();

  mkdirSync(OUTPUT_DIR, { recursive: true });
  const outFile = join(
    OUTPUT_DIR,
    `smoke-${new Date().toISOString().replace(/[:.]/g, "-")}.json`
  );

  logSection("1) Register — POST /register");
  if (!apiKey || FORCE_REGISTER) {
    const name = process.env.LOCUS_REGISTER_NAME || "SpendBound Smoke";
    const email = (process.env.LOCUS_REGISTER_EMAIL || "").trim();
    const payload = email ? { name, email } : { name };
    const { res, json, url } = await locusFetch("/register", {
      method: "POST",
      body: payload,
    });
    artifacts.register = { requestUrl: url, status: res.status, body: json };
    console.log(`HTTP ${res.status}\n${j(json)}`);

    if (!json?.success || !json?.data?.apiKey) {
      console.error("\nRegister failed or unexpected shape. Stopping.");
      writeFileSync(outFile, j(artifacts), "utf8");
      process.exit(1);
    }
    apiKey = json.data.apiKey;
    const reg = extractRegisterFields(json);
    console.log("\n--- Captured register fields (ownerPrivateKey is recovery — store offline) ---");
    console.log(j(reg));
  } else {
    console.log("Skipping register (LOCUS_API_KEY set). Set LOCUS_SMOKE_REGISTER=1 to register again.");
  }

  logSection("2) Poll — GET /status (until deployed / max attempts)");
  let lastStatus = null;
  for (let i = 0; i < MAX_ATTEMPTS; i++) {
    const { res, json } = await locusFetch("/status", { token: apiKey });
    lastStatus = { attempt: i + 1, httpStatus: res.status, body: json };
    artifacts.statusPolls.push(lastStatus);
    const ws =
      json?.data?.walletStatus ??
      json?.data?.wallet_status ??
      json?.walletStatus;
    console.log(`[${i + 1}/${MAX_ATTEMPTS}] walletStatus=${ws ?? "(missing)"} HTTP ${res.status}`);
    if (res.ok && json?.success && ws === "deployed") break;
    await new Promise((r) => setTimeout(r, POLL_MS));
  }
  console.log("\nLast status payload:\n" + j(lastStatus?.body));

  logSection("3) Balance — GET /pay/balance");
  {
    const { res, json } = await locusFetch("/pay/balance", { token: apiKey });
    artifacts.balance = { httpStatus: res.status, body: json };
    console.log(`HTTP ${res.status}\n${j(json)}`);
  }

  logSection("4) Pay — POST /pay/send (tiny USDC)");
  if (!PAY_TO) {
    console.log(
      "SKIPPED: set LOCUS_PAY_TO_ADDRESS to a Base 0x address to run the payment step."
    );
  } else {
    const { res, json } = await locusFetch("/pay/send", {
      method: "POST",
      token: apiKey,
      body: {
        to_address: PAY_TO,
        amount: PAY_AMOUNT,
        memo: PAY_MEMO,
      },
    });
    artifacts.paySend = { httpStatus: res.status, body: json };
    console.log(`HTTP ${res.status}\n${j(json)}`);
    printProofShape("pay/send response", json);

    const txId = json?.data?.transaction_id;
    if (txId) {
      logSection("5) Transaction detail — GET /pay/transactions/:id");
      const detail = await locusFetch(`/pay/transactions/${txId}`, { token: apiKey });
      artifacts.transactionDetail = {
        httpStatus: detail.res.status,
        body: detail.json,
      };
      console.log(`HTTP ${detail.res.status}\n${j(detail.json)}`);
    }
  }

  logSection("6) Persist for SpendBound app env (copy into .env.local)");
  console.log(`
LOCUS_API_BASE_URL=${BASE}
LOCUS_API_KEY=${apiKey}
# Recovery / linkage — NOT a normal runtime secret:
# LOCUS_OWNER_PRIVATE_KEY=<from register; shown once>
# LOCUS_OWNER_ADDRESS=<from register>
# LOCUS_WALLET_ID=<from register data.walletId>
`);

  writeFileSync(outFile, j(artifacts), "utf8");
  console.log(`\nArtifacts written: ${outFile}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
