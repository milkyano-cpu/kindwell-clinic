"use client";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import type { StepProps } from "@/lib/booking/types";
import { intakeFormFor } from "@/lib/booking/intake-config";

function buildFormUrl(formId: string, ref: string, data: StepProps["data"]): string {
  const p = data.patient;
  const [day, month, year] = (p?.dob ?? "").split("/");
  const params = new URLSearchParams({
    bookingRef: ref,
    ...(p && {
      "name[first]": p.firstName,
      "name[last]": p.lastName,
      "dateof[day]": day ?? "",
      "dateof[month]": month ?? "",
      "dateof[year]": year ?? "",
      "address[addr_line1]": p.address1,
      "address[city]": p.suburb,
      "address[state]": p.state,
      "address[postal]": p.postcode,
      email: p.email,
    }),
  });
  return `https://form.jotform.com/${formId}?${params}`;
}

export function IntakeStep({ data, update, next, back }: StepProps) {
  const formId = intakeFormFor(data.service);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // One ref per booking, kept across back/forward so the patient doesn't refill the form
  const ref = useMemo(() => data.intakeRef ?? crypto.randomUUID(), [data.intakeRef]);
  useEffect(() => {
    if (!data.intakeRef) update({ intakeRef: ref });
  }, [data.intakeRef, ref, update]);

  const verify = async () => {
    setChecking(true);
    setError(null);
    try {
      // Jotform can take a few seconds to make a fresh submission visible to its API, so retry a "not found"
      let res: Response | undefined;
      for (let attempt = 0; attempt < 4; attempt++) {
        if (attempt) await new Promise((r) => setTimeout(r, 2500));
        res = await fetch("/api/intake", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ intakeRef: ref, serviceCategory: data.service }),
        });
        if (res.status !== 404) break;
      }
      if (!res!.ok) {
        const body = await res!.json().catch(() => ({}));
        throw new Error(body?.error ?? "We couldn't confirm your form. Please try again.");
      }
      update({ intakeSubmitted: true });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setChecking(false);
    }
  };

  // Jotform's embed posts a message when the form is submitted; check with the server straight away
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (!/jotform\.com$/.test(new URL(e.origin).hostname)) return;
      const msg = typeof e.data === "string" ? e.data : JSON.stringify(e.data);
      if (msg.includes("submission-completed")) verify();
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!formId) return null;

  return (
    <div className="space-y-6 py-15">
      <div className="text-center space-y-1.5">
        <h1 className="text-4xl font-bold text-[#6E78FF] text-balance">Your intake form.</h1>
        <p className="text-sm text-muted-foreground">
          Required before your first consultation. Your answers go straight to the clinic.
        </p>
      </div>

      {data.intakeSubmitted ? (
        <div className="rounded-2xl bg-white p-10 shadow-sm text-center space-y-2">
          <p className="text-lg font-semibold text-[#6E78FF]">Intake form received.</p>
          <p className="text-sm text-muted-foreground">You can now confirm and pay for your booking.</p>
        </div>
      ) : (
        <div className="rounded-2xl bg-white shadow-sm overflow-hidden">
          <iframe
            title="Kindwell intake form"
            src={buildFormUrl(formId, ref, data)}
            className="w-full h-[75vh] border-0"
            allow="geolocation; microphone; camera"
          />
        </div>
      )}

      {error && (
        <p className="text-center text-sm font-medium text-red-600">{error}</p>
      )}

      <div className="flex flex-col items-center gap-3">
        {data.intakeSubmitted ? (
          <Button onClick={next} className="w-full max-w-xs py-6 text-base bg-[#6E78FF] hover:bg-[#6E78FF]/90">
            Continue to payment
          </Button>
        ) : (
          <Button
            onClick={verify}
            disabled={checking}
            className="w-full max-w-xs py-6 text-base bg-[#6E78FF] hover:bg-[#6E78FF]/90"
          >
            {checking ? "Checking…" : "I've submitted the form"}
          </Button>
        )}
        <button
          onClick={back}
          className="cursor-pointer text-xs font-semibold tracking-wide text-foreground underline underline-offset-4 transition-colors hover:text-[#6E78FF]"
        >
          BACK
        </button>
      </div>
    </div>
  );
}
