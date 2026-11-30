import type { ServiceType } from "./types";

// Kindwell's own Jotform intake forms (US region). Smoking cessation form not received yet.
export const INTAKE_FORM_ID: Partial<Record<ServiceType, string>> = {
  "alternative-medicine": "261318875902059",
};

export function intakeFormFor(service: ServiceType | null | undefined): string | undefined {
  return service ? INTAKE_FORM_ID[service] : undefined;
}
