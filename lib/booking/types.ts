export type ServiceType = "smoking-cessation" | "alternative-medicine";
export type VisitType = "initial" | "follow-up";
export type ConsultationMode = "telehealth" | "face-to-face";

export type StepId =
  | "service" | "first-visit" | "welcome" | "suitability"
  | "consultation-mode" | "provider" | "date-time"
  | "patient-details" | "referring-gp" | "questionnaire"
  | "intake" | "confirm-payment" | "confirmed";

export type SuitabilityAnswers = Record<string, string | boolean>;

export interface ReferringGP {
  hasReferrer: boolean | null;
  name: string;
  email: string;
}

export interface BookingData {
  service: ServiceType | null;
  email: string | null;
  mobile: string | null;
  visitType: VisitType | null;
  firstName?: string | null; // returning patients only, from MediRecords, for the greeting
  suitability: SuitabilityAnswers | null;
  consultationMode: ConsultationMode | null;
  duration: 5 | 10 | 15 | 20 | null;
  providerId: string | null;
  providerName: string | null;
  grossCents: number | null;
  slot: string | null; // "YYYY-MM-DDTHH:MM" — full ISO schedule time
  appointmentId: string | null;
  bookingKey: string | null; // idempotency key — stable per slot selection, cleared when slot changes
  expiresAt: string | null; // ISO timestamp — slot lock expiry, persisted so timer survives refresh
  patient: PatientDetails | null;
  referringGP: ReferringGP | null;
  questionnaire: Record<string, string | boolean> | null;
  intakeRef: string | null; // hidden Jotform field, ties the submission to this booking
  intakeSubmitted: boolean;
}

export interface PatientDetails {
  title: string;
  firstName: string;
  lastName: string;
  dob: string;
  gender: string;
  address1: string;
  suburb: string;
  state: string;
  postcode: string;
  mobile: string;
  email: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  emergencyRelationship: string;
  medicareNumber: string;
  ihiNumber: string;
}

export interface StepProps {
  data: BookingData;
  update: (patch: Partial<BookingData>) => void;
  next: () => void;
  back: () => void;
  goTo: (stepId: StepId) => void;
}