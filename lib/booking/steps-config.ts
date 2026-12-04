import type { ServiceType, StepId, VisitType } from "./types";
import { intakeFormFor } from "./intake-config";

export function getSteps(visitType: VisitType, service?: ServiceType | null): StepId[] {
  const steps: StepId[] = ["service", "first-visit", "welcome"];
  // if (visitType === "initial") steps.push("suitability");
  steps.push("consultation-mode", "provider", "date-time");
  if (visitType !== "follow-up") steps.push("patient-details");
  // steps.push("referring-gp"); // pending: MediRecords referral API requires internal UUIDs — handled manually by clinic
  // if (visitType === "initial") steps.push("questionnaire"); // pending: no write endpoint for FHIR consent — handled manually by clinic
  if (visitType === "initial" && intakeFormFor(service)) steps.push("intake");
  steps.push("confirm-payment", "confirmed");
  return steps;
}

export const CORE_STEPS: StepId[] = ["consultation-mode", "date-time", "confirm-payment"];
