import type { ServiceType } from "./types";

// Kindwell's own Jotform intake forms (US region). Smoking cessation form not received yet.
export const INTAKE_FORM_ID: Partial<Record<ServiceType, string>> = {
  // NEXT_PUBLIC_JOTFORM_ALT_MED_FORM_ID points local tests at a copy of the form in another Jotform account
  "alternative-medicine": process.env.NEXT_PUBLIC_JOTFORM_ALT_MED_FORM_ID || "261318875902059",
};

export function intakeFormFor(service: ServiceType | null | undefined): string | undefined {
  return service ? INTAKE_FORM_ID[service] : undefined;
}
