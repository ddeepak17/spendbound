"use client";

import type { TreasuryPolicy } from "@/lib/types";
import { truncateAddress } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function PolicyCard({ policy }: { policy: TreasuryPolicy }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Treasury Policy</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-px rounded-lg bg-border overflow-hidden">
          <PolicyField label="Chain" value={policy.allowedChain} />
          <PolicyField label="Asset" value={policy.allowedAsset} />
          <PolicyField label="Category" value={policy.allowedCategory} />
          <PolicyField
            label="Auto-pay cap"
            value={`${policy.autoPayCapUsdc} USDC`}
          />
          <PolicyField
            label="Approval limit"
            value={`${policy.approvalThresholdUsdc} USDC`}
          />
        </div>

        <div className="mt-6 pt-1">
          <p className="text-xs text-muted-foreground mb-3">Approved vendors</p>
          <div className="flex flex-wrap gap-2">
            {policy.approvedVendors.map((v) => (
              <div
                key={v.address}
                className="flex items-center gap-2 rounded-lg border bg-background px-3 py-2"
              >
                <span className="text-sm font-medium">{v.name}</span>
                <Badge variant="secondary" className="font-mono">
                  {truncateAddress(v.address)}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function PolicyField({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="bg-card px-4 py-3">
      <p className="text-[11px] text-muted-foreground uppercase tracking-wide">
        {label}
      </p>
      <p className={`text-sm font-semibold mt-0.5 ${accent ? "text-foreground" : ""}`}>
        {value}
      </p>
    </div>
  );
}
