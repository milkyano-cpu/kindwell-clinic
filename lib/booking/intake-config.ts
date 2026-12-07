import type { ServiceType } from "./types";

// Kindwell's own Jotform intake forms (account "Voraphol", US region), sent by Davin on 7 Dec.
// The NEXT_PUBLIC_ overrides point the demo and local tests at copies in our dummy Jotform account
// (scripts/clone-jotform-to-demo.mjs), so nobody submits test data into Kindwell's real forms.
export const INTAKE_FORM_ID: Partial<Record<ServiceType, string>> = {
  "alternative-medicine": process.env.NEXT_PUBLIC_JOTFORM_ALT_MED_FORM_ID || "261318875902059",
  "smoking-cessation": process.env.NEXT_PUBLIC_JOTFORM_SMK_CES_FORM_ID || "263296942471062",
};

export function intakeFormFor(service: ServiceType | null | undefined): string | undefined {
  return service ? INTAKE_FORM_ID[service] : undefined;
}
