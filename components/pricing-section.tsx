"use client";
import { useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const; // soft ease-out for every pricing transition
import { CircleCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ConsultationMode, ServiceType } from "@/lib/booking/types";

// Built from Davin's "Pricing — soft cards with toggle" design (Slack, 10 Dec 2026).
// After-rebate figures are Davin's; shortcut: hard-coded, update when Medicare changes the rebate.

type Consult = {
  kind: "initial" | "review";
  price: number;
  afterRebate: string;
  minutes: { "face-to-face": number; telehealth: number };
  includes: [string, string];
};

type Service = {
  id: ServiceType;
  title: string;
  consults: [Consult, Consult];
  telehealthPrices: [number, number];
};

const SERVICES: Service[] = [
  {
    id: "alternative-medicine",
    title: "Alternative Medicine",
    telehealthPrices: [89, 59],
    consults: [
      {
        kind: "initial",
        price: 119,
        afterRebate: "$31.90",
        minutes: { "face-to-face": 20, telehealth: 20 },
        includes: ["Assess condition & medical history", "Treatment plan, if clinically appropriate"],
      },
      {
        kind: "review",
        price: 59,
        afterRebate: "$13.95",
        minutes: { "face-to-face": 10, telehealth: 10 },
        includes: ["Assess progress and medications", "Updated treatment plan"],
      },
    ],
  },
  {
    id: "smoking-cessation",
    title: "Smoking Cessation",
    telehealthPrices: [59, 49],
    consults: [
      {
        kind: "initial",
        price: 59,
        afterRebate: "$13.95",
        minutes: { "face-to-face": 10, telehealth: 10 },
        includes: ["Smoking history & quit goals", "Quit plan, if clinically appropriate"],
      },
      {
        kind: "review",
        price: 49,
        afterRebate: "$3.95",
        minutes: { "face-to-face": 10, telehealth: 10 },
        includes: ["Review progress", "Adjust quit plan as needed"],
      },
    ],
  },
];

const TELEHEALTH_NOTE = {
  initial: "Initial telehealth consultations are not eligible for a Medicare rebate.",
  review:
    "A Medicare rebate may apply if you have had a face-to-face consultation with us in the last 12 months.",
};

const TermsLink = ({ children }: { children: React.ReactNode }) => (
  <a href="/terms" className="text-[#4F46E5] underline underline-offset-2">
    {children}
  </a>
);

function ModeToggle({ id, mode, onChange }: { id: string; mode: ConsultationMode; onChange: (m: ConsultationMode) => void }) {
  return (
    <div className="inline-flex rounded-full bg-white p-1 shadow-sm" role="group" aria-label={id === "smoking-cessation" ? "Smoking Cessation consultation mode" : "Alternative Medicine consultation mode"}>
      {(["face-to-face", "telehealth"] as const).map((m) => (
        <button
          key={m}
          type="button"
          aria-pressed={mode === m}
          onClick={() => onChange(m)}
          className={cn(
            "relative rounded-full px-5 py-2 text-sm font-medium transition-colors duration-300 md:px-7 md:text-base",
            mode === m ? "text-white" : "text-[#1F2937] hover:text-[#5B5FE8]"
          )}
        >
          {mode === m && (
            <motion.span
              layoutId={`pill-${id}`}
              className="absolute inset-0 rounded-full bg-[#5B5FE8]"
              transition={{ type: "spring", bounce: 0.15, duration: 0.55 }}
            />
          )}
          <span className="relative">{m === "face-to-face" ? "Face to Face" : "Telehealth"}</span>
        </button>
      ))}
    </div>
  );
}

function ConsultCard({ service, consult, index, mode }: { service: Service; consult: Consult; index: number; mode: ConsultationMode }) {
  const initial = consult.kind === "initial";
  const mins = service.id === "alternative-medicine" && initial && mode === "telehealth" ? "10 or 20" : consult.minutes[mode];
  const f2f = mode === "face-to-face";
  const price = f2f ? consult.price : service.telehealthPrices[index];

  return (
    <motion.div
      layout
      whileHover={{ y: -6 }}
      transition={{ layout: { duration: 0.5, ease: EASE }, y: { type: "spring", stiffness: 180, damping: 20 } }}
      className={cn(
        "relative flex flex-col rounded-3xl p-5 transition-shadow duration-500 ease-out hover:shadow-[0_24px_48px_-24px_rgba(31,41,55,0.35)] lg:p-10",
        initial ? "bg-[#E6E5FB]" : "bg-[#FCE5D8]"
      )}
    >
      <motion.h4 layout="position" className="text-xl text-[#1F2937] md:text-2xl">{initial ? "Initial Consultation" : "Review Consultation"}</motion.h4>

      <AnimatePresence mode="popLayout" initial={false}>
      <motion.div
        key={mode}
        layout
        initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        exit={{ opacity: 0, y: -12, filter: "blur(4px)" }}
        transition={{ duration: 0.45, ease: EASE }}
      >
      {f2f ? (
        <>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white p-3 lg:p-5">
              <p className="text-xs text-[#4B5563] md:text-sm">Consultation fee</p>
              <p className="mt-1 text-[clamp(1.5rem,7.2vw,1.875rem)] text-[#1F2937] lg:text-5xl">${price}</p>
            </div>
            <div className="rounded-2xl bg-white p-3 lg:p-5">
              <p className="text-xs text-[#4B5563] md:text-sm">Your cost after rebate</p>
              <p className="mt-1 text-[clamp(1.5rem,7.2vw,1.875rem)] text-[#2E7D32] lg:text-5xl">{consult.afterRebate}</p>
            </div>
          </div>
          <p className="mt-3 text-sm text-[#4B5563] md:text-base">{mins} minutes</p>
        </>
      ) : (
        <>
          <p className="mt-6 flex flex-wrap items-baseline gap-2 text-[#1F2937]">
            <span className="text-6xl font-light md:text-7xl">${price}</span>
            <span className="text-base md:text-lg">/ {mins} mins</span>
          </p>
          <p className="mt-3 text-sm text-[#4B5563]">
            {TELEHEALTH_NOTE[consult.kind]}
            {initial ? <br /> : " "}
            See <TermsLink>T&amp;Cs</TermsLink> for more information.
          </p>
        </>
      )}
      </motion.div>
      </AnimatePresence>

      <motion.div layout="position" transition={{ duration: 0.5, ease: EASE }} className="flex flex-1 flex-col">
      <span className="mt-6 w-fit rounded-full bg-white px-5 py-2 text-sm text-[#1F2937] md:text-base">
        {initial ? "New patients" : "Existing patients"}
      </span>

      <hr className="my-6 border-[#1F2937]/10" />

      <p className="text-sm text-[#1F2937] md:text-base">Includes:</p>
      <motion.ul
        key={mode}
        initial="hidden"
        animate="show"
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05, delayChildren: 0.1 } } }}
        className="mt-3 flex-1 space-y-2 text-sm text-[#1F2937] md:text-base"
      >
        {[`${mins} minute ${f2f ? "face-to-face" : "telehealth"} consultation`, ...consult.includes].map((line) => (
          <motion.li
            key={line}
            variants={{ hidden: { opacity: 0, x: -6 }, show: { opacity: 1, x: 0, transition: { duration: 0.4, ease: EASE } } }}
            className="flex items-center gap-3"
          >
            <CircleCheck className="h-5 w-5 shrink-0 text-[#1F2937]" strokeWidth={1.5} />
            {line}
          </motion.li>
        ))}
      </motion.ul>

      <a
        href={`/booking?service=${service.id}&mode=${mode}`}
        className="mt-8 block rounded-2xl bg-[#FF8D54] py-4 text-center text-lg font-semibold text-white shadow-[0_10px_28px_-10px_rgba(255,141,84,0.9)] transition-[background-color,transform,box-shadow] duration-300 ease-out hover:bg-[#FF8D54]/90 hover:shadow-[0_14px_34px_-10px_rgba(255,141,84,1)] active:scale-[0.98]"
      >
        {initial ? "Book now" : "Book review"}
      </a>
      </motion.div>
    </motion.div>
  );
}

export function PricingSection({ only }: { only?: ServiceType }) {
  const [modes, setModes] = useState<Record<ServiceType, ConsultationMode>>({
    "alternative-medicine": "face-to-face",
    "smoking-cessation": "telehealth",
  });

  return (
    <MotionConfig reducedMotion="user">
    <section id="pricing" className="scroll-mt-[81px] bg-[#FBF3EE] py-16 md:py-24">
      <div className="container mx-auto max-w-6xl px-4">
        <h2 className="text-4xl font-normal text-[#1F2937] md:text-6xl">
          <span className="text-secondary italic font-normal">Transparent,</span> consultation fees
        </h2>
        <p className="mt-3 max-w-4xl text-[#4B5563]">
          {!only && <>Choose the consultation that feels right for you, in person or from home.<br /></>}
          No hidden costs, just clear pricing and what you’ll pay after your Medicare rebate.
        </p>

        {SERVICES.filter((service) => !only || service.id === only).map((service) => (
          <div key={service.id} className="mt-12 md:mt-16">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <h3 className="text-3xl font-medium text-[#1F2937] md:text-4xl">{service.title}</h3>
              <ModeToggle id={service.id} mode={modes[service.id]} onChange={(m) => setModes((s) => ({ ...s, [service.id]: m }))} />
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              {service.consults.map((c, i) => (
                <ConsultCard key={c.kind} service={service} consult={c} index={i} mode={modes[service.id]} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
    </MotionConfig>
  );
}
