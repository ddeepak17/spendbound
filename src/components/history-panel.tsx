"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { truncateAddress } from "@/lib/utils";

export interface HistoryEntry {
  id: number;
  vendor: string;
  amount: number;
  asset: string;
  outcome: "APPROVED" | "APPROVAL_REQUIRED" | "BLOCKED";
  transactionId?: string;
  timestamp: string;
}

const OUTCOME_BADGE = {
  APPROVED: "success" as const,
  APPROVAL_REQUIRED: "warning" as const,
  BLOCKED: "destructive" as const,
};

const OUTCOME_LABEL = {
  APPROVED: "Approved",
  APPROVAL_REQUIRED: "Approval Required",
  BLOCKED: "Blocked",
};

export function HistoryPanel({ entries }: { entries: HistoryEntry[] }) {
  if (entries.length === 0) return null;

  const counts = {
    approved: entries.filter((e) => e.outcome === "APPROVED").length,
    approval: entries.filter((e) => e.outcome === "APPROVAL_REQUIRED").length,
    blocked: entries.filter((e) => e.outcome === "BLOCKED").length,
  };

  return (
    <Card className="border-dashed">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Session History
          </CardTitle>
          <div className="flex gap-1.5 text-[10px]">
            {counts.approved > 0 && (
              <Badge variant="success" className="px-1.5 py-0">
                {counts.approved} approved
              </Badge>
            )}
            {counts.approval > 0 && (
              <Badge variant="warning" className="px-1.5 py-0">
                {counts.approval} approval
              </Badge>
            )}
            {counts.blocked > 0 && (
              <Badge variant="destructive" className="px-1.5 py-0">
                {counts.blocked} blocked
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="divide-y divide-foreground/[0.05]">
          {entries
            .slice()
            .reverse()
            .map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-4 py-2 text-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Badge
                    variant={OUTCOME_BADGE[entry.outcome]}
                    className="text-[10px] px-1.5 py-0 shrink-0"
                  >
                    {OUTCOME_LABEL[entry.outcome]}
                  </Badge>
                  <span className="truncate font-medium">
                    {entry.vendor}
                  </span>
                  <span className="text-muted-foreground shrink-0">
                    {entry.amount} {entry.asset}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0 text-muted-foreground">
                  {entry.transactionId && (
                    <span className="font-mono text-[10px]">
                      {truncateAddress(entry.transactionId, 4)}
                    </span>
                  )}
                  <span className="text-[10px]">
                    {new Date(entry.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              </div>
            ))}
        </div>
      </CardContent>
    </Card>
  );
}
