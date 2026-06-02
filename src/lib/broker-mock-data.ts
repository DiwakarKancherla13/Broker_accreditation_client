export const requiredDocs = [
  { key: "ABN", title: "ABN Document", description: "Australian Business Number registration extract" },
  { key: "BROKER", title: "Broker Application", description: "Broker accreditation application form" },
  { key: "CRN", title: "CRN Document", description: "Credit Representative Number / ASIC extract" },
  { key: "CCG", title: "CCG Document", description: "Credit Guide & Quote (CCG)" },
] as const;

export type DocKey = (typeof requiredDocs)[number]["key"];

export const AGENT_LABELS: Record<string, { name: string; label: string }> = {
  step2_registry_validation: { name: "RegistryValidationAgent", label: "Registry validation" },
  step3_credit_guide_verification: { name: "CreditGuideVerificationAgent", label: "Credit guide verification" },
  step4_bid_verification: { name: "BIDVerificationAgent", label: "BID verification" },
  step5_final_decision: { name: "FinalDecisionAgent", label: "Final decision" },
};
