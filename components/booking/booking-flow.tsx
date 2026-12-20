"use client";
import type { ComponentType } from "react";
import { useBookingFlow } from "@/hooks/use-booking-flow";
import { ProgressStepper } from "./progress-stepper";
import { ServiceStep } from "./steps/service-step";
import { FirstVisitStep } from "./steps/first-visit-step";
import { WelcomeStep } from "./steps/welcome-step";
import { SuitabilityCheckStep } from "./steps/suitability-check-step";
import { ConsultationModeStep } from "./steps/consultation-mode-step";
import { ProviderStep } from "./steps/provider-step";
import { DateTimeStep } from "./steps/date-time-step";
import { PatientDetailsStep } from "./steps/patient-details-step";
import { ReferringGPStep } from "./steps/referring-gp-step";
import { QuestionnaireStep } from "./steps/questionnaire-step";
import { IntakeStep } from "./steps/intake-step";
import { ConfirmPaymentStep } from "./steps/confirm-payment-step";
import { ConfirmedStep } from "./steps/confirmed-step";
import type { ConsultationMode, ServiceType, StepId, StepProps } from "@/lib/booking/types";

const STEP_COMPONENTS: Record<StepId, ComponentType<StepProps>> = {
  service: ServiceStep,
  "first-visit": FirstVisitStep,
  welcome: WelcomeStep,
  suitability: SuitabilityCheckStep,
  "consultation-mode": ConsultationModeStep,
  provider: ProviderStep,
  "date-time": DateTimeStep,
  "patient-details": PatientDetailsStep,
  "referring-gp": ReferringGPStep,
  questionnaire: QuestionnaireStep,
  intake: IntakeStep,
  "confirm-payment": ConfirmPaymentStep,
  confirmed: ConfirmedStep,
};

const WIDE_STEPS: StepId[] = ["patient-details", "questionnaire", "intake"];

interface BookingFlowProps {
  initialService?: ServiceType;
  initialMode?: ConsultationMode;
}

export function BookingFlow({ initialService, initialMode }: BookingFlowProps) {
  const flow = useBookingFlow({ service: initialService, consultationMode: initialMode });
  const StepComponent = STEP_COMPONENTS[flow.currentStep];
  if (flow.hydrated && ["patient-details", "referring-gp", "intake", "questionnaire", "confirm-payment", "confirmed"].includes(flow.currentStep)) {
    const d = flow.data;
    return <main className="mx-auto max-w-lg px-5 py-16 text-[#1F2937]">
      <p className="mb-2 text-sm font-semibold text-[#4f55c3]">Booking preview</p>
      <h1 className="text-4xl font-semibold">Consultation summary</h1>
      <div className="my-7 space-y-3 rounded-3xl bg-[#EDF1FF] p-6">
        <p className="text-lg font-semibold">{d.service === "smoking-cessation" ? "Smoking Cessation" : "Alternative Medicine"}</p>
        <p>{d.visitType === "initial" ? "Initial consultation" : "Review consultation"} · {d.consultationMode === "telehealth" ? "Telehealth" : "Face to face"}</p>
        <p>{d.providerName || "No preferred doctor"}</p>
        <p>{d.slot && new Date(d.slot).toLocaleString("en-AU",{dateStyle:"medium",timeStyle:"short"})} · Melbourne</p>
        <p className="text-2xl">{d.duration} minutes · {d.grossCents != null ? "A$" + (d.grossCents/100).toFixed(2) : "Fee pending"}</p>
      </div>
      <p>This preview stops before patient details and payment. No appointment has been booked.</p>
      <div className="mt-6 flex gap-4">
        <button onClick={flow.back} className="rounded-xl border px-4 py-3">Change time</button>
        <a href="/" onClick={()=>sessionStorage.removeItem("kindwell-booking")} className="rounded-xl bg-[#5258cc] px-5 py-3 text-white">Back to Kindwell</a>
      </div>
    </main>;
  }
  const isWide = WIDE_STEPS.includes(flow.currentStep);

  if (!flow.hydrated) return <div className="min-h-screen" />;

  return (
    <>
      <ProgressStepper steps={flow.steps} currentIndex={flow.stepIndex} />
      <div className="relative min-h-[80vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img src="/medical-pattern.png" alt="" className="w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0" style={{ background: "radial-gradient(circle at center, white 30%, transparent 75%)" }} />
        </div>
        <div className={`container mx-auto px-4 relative z-10 ${isWide ? "max-w-2xl" : "max-w-lg"}`}>
          <StepComponent {...flow} />
        </div>
      </div>
    </>
  );
}