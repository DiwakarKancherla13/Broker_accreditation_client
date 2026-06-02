import type { DocKey } from "./broker-mock-data";

export const BACKEND_URL =
  (import.meta.env.VITE_BACKEND_URL as string | undefined)?.replace(/\/$/, "") ||
  "http://127.0.0.1:8000";

export type WorkflowResult = {
  step1_extraction: Record<string, unknown>;
  step2_registry_validation: Record<string, unknown>;
  step3_credit_guide_verification: Record<string, unknown>;
  step4_bid_verification: Record<string, unknown>;
  step5_final_decision: Record<string, unknown>;
};

export type WorkflowResponse =
  | { status: "success"; workflow: WorkflowResult }
  | { status: "error"; message: string; partial_results?: Partial<WorkflowResult> };

const FIELD_BY_KEY: Record<DocKey, string> = {
  ABN: "abn_file",
  BROKER: "broker_file",
  CRN: "crn_file",
  CCG: "ccg_file",
};

export async function runWorkflow(files: Record<DocKey, File>): Promise<WorkflowResponse> {
  const form = new FormData();
  (Object.keys(FIELD_BY_KEY) as DocKey[]).forEach((k) => {
    form.append(FIELD_BY_KEY[k], files[k], files[k].name);
  });

  const res = await fetch(`${BACKEND_URL}/workflow`, {
    method: "POST",
    body: form,
  });

  if (!res.ok) {
    throw new Error(`Backend returned ${res.status} ${res.statusText}`);
  }
  return (await res.json()) as WorkflowResponse;
}
