import type {
  TreasuryPolicy,
  NormalizedPaymentRequest,
  PolicyDecision,
  PolicyRuleResult,
} from "./types";

export function evaluatePolicy(
  request: NormalizedPaymentRequest,
  policy: TreasuryPolicy
): PolicyDecision {
  const hardRules: PolicyRuleResult[] = [
    checkChain(request, policy),
    checkAsset(request, policy),
    checkVendor(request, policy),
    checkCategory(request, policy),
    checkMaxAmount(request, policy),
  ];

  const autoPayRule = checkAutoPayCap(request, policy);
  const allRules = [...hardRules, autoPayRule];

  const hardFailed = hardRules.find((r) => !r.passed);

  if (hardFailed) {
    return {
      outcome: "BLOCKED",
      reason: hardFailed.detail,
      rules: allRules,
      violatedRule: hardFailed.rule,
      evaluatedAt: new Date().toISOString(),
    };
  }

  if (!autoPayRule.passed) {
    return {
      outcome: "APPROVAL_REQUIRED",
      reason: `Amount ${request.amount} USDC exceeds the ${policy.autoPayCapUsdc} USDC auto-pay cap but is within the ${policy.approvalThresholdUsdc} USDC approval threshold. Human approval is required.`,
      rules: allRules,
      violatedRule: null,
      evaluatedAt: new Date().toISOString(),
    };
  }

  return {
    outcome: "APPROVED",
    reason: `All policy checks passed. Auto-pay approved for ${request.amount} ${request.asset}.`,
    rules: allRules,
    violatedRule: null,
    evaluatedAt: new Date().toISOString(),
  };
}

function checkChain(
  req: NormalizedPaymentRequest,
  pol: TreasuryPolicy
): PolicyRuleResult {
  const passed = req.chain === pol.allowedChain;
  return {
    rule: "Chain is Base",
    passed,
    detail: passed
      ? `Chain ${req.chain} matches policy.`
      : `Chain ${req.chain} is not allowed. Policy requires ${pol.allowedChain}.`,
  };
}

function checkAsset(
  req: NormalizedPaymentRequest,
  pol: TreasuryPolicy
): PolicyRuleResult {
  const passed = req.asset === pol.allowedAsset;
  return {
    rule: "Asset is USDC",
    passed,
    detail: passed
      ? `Asset ${req.asset} matches policy.`
      : `Asset ${req.asset} is not allowed. Policy requires ${pol.allowedAsset}.`,
  };
}

function checkVendor(
  req: NormalizedPaymentRequest,
  pol: TreasuryPolicy
): PolicyRuleResult {
  const addr = (req.recipientAddress || "").trim();

  if (addr) {
    const approved = pol.approvedVendors.some(
      (v) => v.address.toLowerCase() === addr.toLowerCase()
    );
    return {
      rule: "Approved vendor",
      passed: approved,
      detail: approved
        ? `Vendor ${req.vendorName} is on the approved list (wallet match).`
        : `Wallet ${addr} is not an approved vendor address.`,
    };
  }

  const email = (req.vendorEmail || "").trim();
  if (!email) {
    return {
      rule: "Approved vendor",
      passed: false,
      detail:
        "No wallet address on file — add a vendor email for email escrow, or provide an approved wallet address.",
    };
  }

  const nameKey = req.vendorName.trim().toLowerCase();
  const approvedByName = pol.approvedVendors.some(
    (v) => v.name.trim().toLowerCase() === nameKey
  );

  return {
    rule: "Approved vendor",
    passed: approvedByName,
    detail: approvedByName
      ? `Vendor ${req.vendorName} is approved for email payout (${email}).`
      : `Vendor name does not match an approved payee for email-only invoices.`,
  };
}

function checkCategory(
  req: NormalizedPaymentRequest,
  pol: TreasuryPolicy
): PolicyRuleResult {
  const passed = req.category === pol.allowedCategory;
  return {
    rule: "Category is vendor-services",
    passed,
    detail: passed
      ? `Category ${req.category} matches policy.`
      : `Category ${req.category} is not allowed. Policy requires ${pol.allowedCategory}.`,
  };
}

function checkMaxAmount(
  req: NormalizedPaymentRequest,
  pol: TreasuryPolicy
): PolicyRuleResult {
  const passed = req.amount <= pol.approvalThresholdUsdc;
  return {
    rule: `Amount ≤ ${pol.approvalThresholdUsdc} USDC`,
    passed,
    detail: passed
      ? `Amount ${req.amount} USDC is within the ${pol.approvalThresholdUsdc} USDC maximum.`
      : `Amount ${req.amount} USDC exceeds the ${pol.approvalThresholdUsdc} USDC maximum.`,
  };
}

function checkAutoPayCap(
  req: NormalizedPaymentRequest,
  pol: TreasuryPolicy
): PolicyRuleResult {
  const passed = req.amount <= pol.autoPayCapUsdc;
  return {
    rule: `Amount ≤ ${pol.autoPayCapUsdc} USDC (auto-pay)`,
    passed,
    detail: passed
      ? `Amount ${req.amount} USDC is within the ${pol.autoPayCapUsdc} USDC auto-pay cap.`
      : `Amount ${req.amount} USDC exceeds the ${pol.autoPayCapUsdc} USDC auto-pay cap. Human approval is required.`,
  };
}
