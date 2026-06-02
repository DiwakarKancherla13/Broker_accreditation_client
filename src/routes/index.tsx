import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Loader2, ShieldCheck, AlertCircle } from "lucide-react";
import { DocumentUpload, type UploadedFile } from "@/components/broker/DocumentUpload";
import { ExtractedData } from "@/components/broker/ExtractedData";
import { AgentResponses } from "@/components/broker/AgentResponses";
import { Button } from "@/components/ui/button";
import { type DocKey, requiredDocs } from "@/lib/broker-mock-data";
import { runWorkflow, BACKEND_URL, type WorkflowResult } from "@/lib/broker-api";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Broker Validator Platform" },
      {
        name: "description",
        content:
          "Upload broker documents, extract data, and run validation agents for accreditation decisions.",
      },
    ],
  }),
  component: Index,
});

type Step = "upload" | "processing" | "extracted" | "agents";

const STEPS: { id: Exclude<Step, "processing">; label: string }[] = [
  { id: "upload", label: "Upload Documents" },
  { id: "extracted", label: "Review Extracted Data" },
  { id: "agents", label: "Validation Results" },
];

function Index() {
  const [step, setStep] = useState<Step>("upload");
  const [uploadedFiles, setUploadedFiles] = useState<Record<DocKey, UploadedFile>>({
    ABN: null,
    BROKER: null,
    CRN: null,
    CCG: null,
  });
  const [workflow, setWorkflow] = useState<WorkflowResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const stepIndex = STEPS.findIndex(
    (s) => s.id === (step === "processing" ? "upload" : step),
  );

  const startWorkflow = async () => {
    setError(null);
    const missing = requiredDocs.find((d) => !uploadedFiles[d.key]?.file);
    if (missing) {
      setError(`Missing file for ${missing.title}`);
      return;
    }
    setStep("processing");
    try {
      const filesPayload = {
        ABN: uploadedFiles.ABN!.file,
        BROKER: uploadedFiles.BROKER!.file,
        CRN: uploadedFiles.CRN!.file,
        CCG: uploadedFiles.CCG!.file,
      };
      const res = await runWorkflow(filesPayload);
      if (res.status !== "success") {
        throw new Error(res.message || "Workflow failed");
      }
      setWorkflow(res.workflow);
      setStep("extracted");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setStep("upload");
    }
  };

  const restart = () => {
    setWorkflow(null);
    setError(null);
    setStep("upload");
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold leading-tight text-foreground">
                Broker Validator
              </p>
              <p className="text-xs text-muted-foreground">Accreditation pipeline</p>
            </div>
          </div>
          <nav className="hidden items-center gap-2 sm:flex">
            {STEPS.map((s, i) => (
              <div key={s.id} className="flex items-center gap-2">
                <span
                  className={cn(
                    "flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium",
                    i <= stepIndex
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  {i + 1}
                </span>
                <span
                  className={cn(
                    "text-xs",
                    i === stepIndex ? "font-medium text-foreground" : "text-muted-foreground",
                  )}
                >
                  {s.label}
                </span>
                {i < STEPS.length - 1 && <span className="mx-1 h-px w-6 bg-border" />}
              </div>
            ))}
          </nav>
        </div>
      </header>

      <main className="px-4 py-10">
        {error && step === "upload" && (
          <div className="mx-auto mb-6 flex max-w-4xl items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-medium">Workflow failed</p>
              <p className="mt-1 break-all">{error}</p>
              <p className="mt-1 text-xs opacity-80">Backend: {BACKEND_URL}</p>
            </div>
          </div>
        )}

        {step === "upload" && (
          <DocumentUpload
            uploadedFiles={uploadedFiles}
            onUploadChange={setUploadedFiles}
            onComplete={startWorkflow}
          />
        )}

        {step === "processing" && (
          <div className="mx-auto flex max-w-lg flex-col items-center justify-center rounded-lg border border-border bg-card p-10 text-center">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <h2 className="mt-4 text-lg font-semibold text-foreground">
              Running validation workflow
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Extracting documents and running all 5 agents. This can take up to a minute.
            </p>
            <p className="mt-3 text-xs text-muted-foreground">Backend: {BACKEND_URL}</p>
            <Button variant="ghost" className="mt-6" onClick={() => setStep("upload")}>
              Cancel
            </Button>
          </div>
        )}

        {step === "extracted" && workflow && (
          <ExtractedData
            uploadedFiles={uploadedFiles}
            extracted={workflow.step1_extraction as Record<string, unknown>}
            onBack={() => setStep("upload")}
            onContinue={() => setStep("agents")}
          />
        )}
        {step === "agents" && workflow && (
          <AgentResponses
            workflow={workflow}
            onBack={() => setStep("extracted")}
            onRestart={restart}
          />
        )}
      </main>
    </div>
  );
}
