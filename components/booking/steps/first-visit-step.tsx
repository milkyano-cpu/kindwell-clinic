"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { StepProps } from "@/lib/booking/types";

function isValidMobile(v: string) {
  return /^04\d{8}$/.test(v.replace(/\s/g, ""));
}

export function FirstVisitStep({ data, update, next, back }: StepProps) {
  const [mobile, setMobile] = useState(data.mobile ?? "");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ mobile?: string }>({});

  const validate = () => {
    const e: { mobile?: string } = {};
    if (!mobile || !isValidMobile(mobile)) e.mobile = "Enter a valid Australian mobile digit phone number (04xxxxxxxx).";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleContinue = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const cleanMobile = mobile.replace(/\s/g, "");
      const params = new URLSearchParams({ mobile: cleanMobile, service: data.service! });
      const res = await fetch(`/api/patient-status?${params}`);
      if (!res.ok) throw new Error();
      const result = await res.json() as { visitType: "initial" | "follow-up"; firstName?: string | null };
      const mobileChanged = data.mobile !== null && data.mobile !== cleanMobile;
      update({
        mobile: cleanMobile,
        visitType: result.visitType,
        firstName: result.firstName ?? null,
        duration: null,
        patient: mobileChanged ? null : data.patient,
      });
      next();
    } catch {
      setErrors({ mobile: "Unable to check your details. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-center">
      <h1 className="text-4xl font-bold text-[#6E78FF] text-balance">Let&apos;s get you booked.</h1>
      <p className="text-muted-foreground text-sm">
        Choose a sample patient to see how the clinic checks for a previous visit.
      </p>

      <div className="space-y-4 text-left">
        <div className="space-y-1.5">
          <fieldset className="mb-4">
            <legend className="mb-2 text-sm font-medium">Demo only · no patient records</legend>
            <div className="grid grid-cols-2 gap-2">
              {[["First visit","0400000001"],["Review","0400000099"]].map(([label,number]) => (
                <button type="button" key={label} aria-pressed={mobile===number}
                  onClick={() => { setMobile(number); setErrors({}); }}
                  className="rounded-xl border border-[#565ed0] p-3 font-medium text-[#484fbc] aria-pressed:bg-[#565ed0] aria-pressed:text-white">
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
          <label htmlFor="sample" className="text-sm font-medium">Sample mobile number</label>
          <div className={`flex rounded-lg border focus-within:ring-1 ${errors.mobile ? "border-red-400 focus-within:ring-red-400" : "border-gray-300 focus-within:ring-[#6E78FF]"}`}>
            <span className="flex items-center px-3 text-sm text-gray-500 border-r">AU</span>
            <input
              type="tel"
              value={mobile}
              id="sample" readOnly placeholder="Select a sample above"
              maxLength={11}
              disabled={loading}
              onChange={(e) => { setMobile(e.target.value); setErrors((p) => ({ ...p, mobile: undefined })); }}
              onKeyDown={(e) => { if (e.key === "Enter") handleContinue(); }}
              className="w-full rounded-r-lg px-3 py-3 text-sm placeholder:text-gray-400 focus:outline-none"
            />
          </div>
          {errors.mobile && <p className="text-xs text-red-600">{errors.mobile}</p>}
        </div>

      </div>

      <div className="flex justify-center">
        <Button
          disabled={!mobile || loading}
          onClick={handleContinue}
          className="w-[300px] bg-[#6E78FF] hover:bg-[#6E78FF]/90"
        >
          {loading ? "Checking…" : "Continue"}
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
