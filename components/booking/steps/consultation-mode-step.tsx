"use client";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import type { ConsultationMode, StepProps } from "@/lib/booking/types";

const MODES: { value: ConsultationMode; label: string; desc: string }[] = [
  {
    value: "face-to-face",
    label: "Face to Face",
    desc: "Attend in clinic at your booked time. May attract a Medicare rebate.",
  },
  {
    value: "telehealth",
    label: "Telehealth",
    desc: "Your doctor calls you directly. Any script arrives by SMS or goes straight to your pharmacy.",
  },
];

// No duration choice: Klein (26 Nov) wants new patients on 20 min and follow-ups on 10, set by the server.
export function ConsultationModeStep({ data, update, next, back }: StepProps) {
  const isSmokingCes = data.service === "smoking-cessation";

  // If user previously selected telehealth but switched service to smoking-ces, reset
  useEffect(() => {
    if (isSmokingCes && data.consultationMode === "telehealth") {
      update({ consultationMode: null, duration: null });
    }
  }, [isSmokingCes]);

  const handleModeSelect = (mode: ConsultationMode) => {
    update({ consultationMode: mode, duration: null });
  };

  const canContinue = !!data.consultationMode;

  return (
    <div className="space-y-6 text-center">
      <div className="flex flex-col items-center gap-2 px-4">
        {/* Davin and Klein, 2 Dec: "Welcome back, <name>" for returning patients, "Welcome on board" for new ones */}
        <p className="text-lg font-semibold text-[#6E78FF]/80">
          {data.visitType === "follow-up" ? (data.firstName ? `Welcome back, ${data.firstName}.` : "Welcome back.") : "Welcome on board."}
        </p>
        <h1 className="text-center text-[28px] font-bold leading-tight text-[#6E78FF] sm:text-4xl">
          How would you like to be seen?
        </h1>
      </div>
      <p className="text-sm text-muted-foreground">
        Choose in person or telehealth, then pick a time.
      </p>

      <div className="space-y-4 text-left">
        {MODES.map((opt) => {
          const disabled = opt.value === "telehealth" && isSmokingCes;
          return (
            <button
              key={opt.value}
              disabled={disabled}
              onClick={() => handleModeSelect(opt.value)}
              className={`w-full flex items-center gap-4 rounded-xl border border-[#6E78FF] bg-white p-4 transition-colors ${
                disabled
                  ? "opacity-40 cursor-not-allowed"
                  : "hover:bg-[#6E78FF]/5"
              }`}
            >
              <span
                className={`h-8 w-8 flex-shrink-0 rounded-full border-2 border-[#6E78FF] ${
                  data.consultationMode === opt.value ? "bg-[#6E78FF]" : "bg-white"
                }`}
              />
              <span className="flex-1 text-left">
                <span className="block whitespace-nowrap font-semibold text-[#6E78FF]">
                  {opt.label}
                </span>
                <span className="block text-sm text-muted-foreground">{opt.desc}</span>
                {disabled && (
                  <span className="block text-xs text-muted-foreground mt-0.5">
                    Not available for Smoking Cessation
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex justify-center">
        <Button
          disabled={!canContinue}
          onClick={next}
          className="w-[300px] bg-[#6E78FF] hover:bg-[#6E78FF]/90"
        >
          Continue
        </Button>
      </div>

      <button
        onClick={back}
        className="cursor-pointer text-xs font-semibold tracking-wide text-foreground underline underline-offset-4 transition-colors hover:text-[#6E78FF]"
      >
        BACK
      </button>
    </div>
  );
}
