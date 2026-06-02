import { useState } from "react";
import { Bot, CheckCircle2, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { AGENT_LABELS } from "@/lib/broker-mock-data";
import type { WorkflowResult } from "@/lib/broker-api";
import { cn } from "@/lib/utils";

type Props = {
  workflow: WorkflowResult;
  onRestart: () => void;
  onBack: () => void;
};

function humanize(key: string) {
  return key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function statusTone(value: string) {
  const v = value.toLowerCase();
  if (["pass", "verified", "active", "accreditation approved", "approved"].includes(v))
    return "text-emerald-700 dark:text-emerald-400";
  if (["none", "n/a", "—"].includes(v)) return "text-muted-foreground";
  if (["fail", "rejected", "critical", "denied"].includes(v)) return "text-destructive";
  return "text-foreground";
}

function FieldCard({ label, value }: { label: string; value: unknown }) {
  const isList = Array.isArray(value);
  const isObject = !isList && value !== null && typeof value === "object";
  return (
    <div className="rounded-md border border-border bg-card">
      <div className="border-b bg-muted/40 px-4 py-2">
        <p className="text-sm font-medium text-primary">{humanize(label)}</p>
      </div>
      <div className="px-4 py-3">
        {isList ? (
          <ul className="list-disc space-y-1 pl-5 text-sm text-foreground">
            {(value as unknown[]).map((v, i) => (
              <li key={i}>{typeof v === "object" ? JSON.stringify(v) : String(v)}</li>
            ))}
          </ul>
        ) : isObject ? (
          <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-xs text-foreground">
            {JSON.stringify(value, null, 2)}
          </pre>
        ) : (
          <p className={cn("font-mono text-sm", statusTone(String(value ?? "")))}>
            {String(value ?? "—")}
          </p>
        )}
      </div>
    </div>
  );
}

const AGENT_STEPS: (keyof WorkflowResult)[] = [
  "step2_registry_validation",
  "step3_credit_guide_verification",
  "step4_bid_verification",
  "step5_final_decision",
];

export function AgentResponses({ workflow, onRestart, onBack }: Props) {
  const [openMap, setOpenMap] = useState<Record<string, boolean>>({
    step2_registry_validation: true,
    step3_credit_guide_verification: true,
    step4_bid_verification: true,
    step5_final_decision: true,
  });

  const toggle = (name: string) =>
    setOpenMap((prev) => ({ ...prev, [name]: !prev[name] }));

  const decision = workflow.step5_final_decision as Record<string, unknown> | undefined;
  const decisionText = (decision?.decision as string) ?? "Completed";

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Agent Detailed Responses
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Outputs from each validation agent in the pipeline.
          </p>
        </div>
        <Badge className="gap-1 bg-emerald-600 hover:bg-emerald-600">
          <CheckCircle2 className="h-3.5 w-3.5" />
          {decisionText}
        </Badge>
      </div>

      <div className="rounded-lg border border-border bg-accent/40 p-4 sm:p-6">
        <div className="space-y-6">
          {AGENT_STEPS.map((stepKey) => {
            const data = (workflow[stepKey] ?? {}) as Record<string, unknown>;
            const meta = AGENT_LABELS[stepKey];
            return (
              <Collapsible
                key={stepKey}
                open={openMap[stepKey]}
                onOpenChange={() => toggle(stepKey)}
              >
                <section className="overflow-hidden rounded-md border border-border bg-card">
                  <CollapsibleTrigger asChild>
                    <header className="flex cursor-pointer items-center justify-between bg-[oklch(0.45_0.02_260)] px-4 py-3 text-white select-none">
                      <div className="flex items-center gap-2">
                        <Bot className="h-4 w-4" />
                        <h2 className="text-sm font-semibold">{meta.name}</h2>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-md border border-white/30 bg-white px-2 py-0.5 text-xs font-medium text-foreground">
                          {meta.label}
                        </span>
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 shrink-0 transition-transform duration-200",
                            openMap[stepKey] && "rotate-180",
                          )}
                        />
                      </div>
                    </header>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    {Object.keys(data).length === 0 ? (
                      <p className="p-4 text-sm text-muted-foreground">No data returned.</p>
                    ) : (
                      <div className="grid gap-3 p-4 sm:grid-cols-2">
                        {Object.entries(data).map(([k, v]) => (
                          <FieldCard key={k} label={k} value={v} />
                        ))}
                      </div>
                    )}
                  </CollapsibleContent>
                </section>
              </Collapsible>
            );
          })}
        </div>
      </div>

      <div className="mt-8 flex justify-between">
        <Button variant="outline" onClick={onBack}>
          Back
        </Button>
        <Button size="lg" onClick={onRestart}>
          Start New Validation
        </Button>
      </div>
    </div>
  );
}
