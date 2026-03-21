export const CHAIN = "Base" as const;
export const ASSET = "USDC" as const;
export const CATEGORY = "vendor-services" as const;
export const AUTO_PAY_CAP_USDC = 200;
export const APPROVAL_THRESHOLD_USDC = 500;

export const LOCUS_API_BASE =
  process.env.LOCUS_API_BASE_URL || "https://beta-api.paywithlocus.com/api";
