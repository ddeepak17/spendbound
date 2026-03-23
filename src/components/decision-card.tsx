"use client";

import type { PolicyDecision, DecisionLogEntry } from "@/lib/types";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle } from "lucide-react";

interface Props {
  decision: PolicyDecision;
  log: DecisionLogEntry[];
}

const OUTCOME_STYLE = {
  APPROVED: {
    border: "border-emerald-500/20",
    badge: "success" as const,
  },
  APPROVAL_REQUIRED: {
    border: "border-amber-500/20",
    badge: "warning" as const,
  },
  BLOCKED: {
    border: "border-red-500/20",
    badge: "destructive" as const,
  },
};

export function DecisionCard({ decision, log }: Props) {
  const style = OUTCOME_STYLE[decision.outcome];

  return (
    <Card className={`animate-fade-in ${style.border}`}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Policy Decision</CardTitle>
          <Badge
            variant={style.badge}
            className="text-xs px-3 py-1"
          >
            {decision.outcome === "APPROVAL_REQUIRED"
              ? "APPROVAL REQUIRED"
              : decision.outcome}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-foreground/80 mb-5">{decision.reason}</p>

        <div className="space-y-2 mb-6">
          {decision.rules.map((r) => (
            <div
              key={r.rule}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm ${
                r.passed
                  ? "bg-emerald-500/5 text-foreground/70"
                  : decision.outcome === "BLOCKED"
                    ? "bg-red-500/10 text-red-400 font-medium"
                    : "bg-amber-500/10 text-amber-400 font-medium"
              }`}
            >
              {r.passed ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              ) : (
                <XCircle className={`h-4 w-4 shrink-0 ${
                  decision.outcome === "BLOCKED" ? "text-red-500" : "text-amber-500"
                }`} />
              )}
              {r.rule}
            </div>
          ))}
        </div>

        <details className="group" open>
          <summary className="cursor-pointer text-xs font-medium text-muted-foreground hover:text-foreground transition-colors select-none">
            Decision log — {log.length} entries
          </summary>
          <ol className="mt-3 space-y-2.5 border-l-2 border-border pl-4 text-xs">
            {log.map((entry, i) => (
              <li key={i} className="relative">
                <div className="absolute -left-[21px] top-1 h-2 w-2 rounded-full bg-border" />
                <p className="font-medium text-foreground/80">{entry.step}</p>
                <p className="text-muted-foreground mt-0.5">{entry.detail}</p>
              </li>
            ))}
          </ol>
        </details>
      </CardContent>
    </Card>
  );
}
