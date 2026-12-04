"use client";
import { motion, useReducedMotion } from "framer-motion";
import { HeartHandshake, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { StepProps } from "@/lib/booking/types";

const BRAND = "#6E78FF";
const ease = [0.22, 1, 0.36, 1] as const;

// Davin and Klein, 2 Dec: its own screen, "Welcome back, <name>" for returning patients, "Welcome on board" for new ones
export function WelcomeStep({ data, next, back }: StepProps) {
  const reduce = useReducedMotion();
  const returning = data.visitType === "follow-up";
  const lead = returning ? (data.firstName ? "Welcome back," : "Welcome back.") : "Welcome on board.";
  const name = returning && data.firstName ? `${data.firstName}.` : null;
  const subtitle = returning ? "Good to see you again. Let's book your follow-up." : "Let's get your first consultation booked.";
  const Icon = returning ? HeartHandshake : Sparkles;

  // Reduced motion: everything simply appears
  const rise = (delay: number) =>
    reduce
      ? {}
      : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, ease, delay } };

  return (
    <div className="relative flex min-h-[60vh] flex-col items-center justify-center gap-6 overflow-hidden py-12 text-center">
      {/* soft drifting glow behind the text */}
      {!reduce && (
        <>
          <motion.div
            aria-hidden
            className="pointer-events-none absolute -top-10 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full blur-3xl"
            style={{ background: `${BRAND}26` }}
            animate={{ scale: [1, 1.15, 1], opacity: [0.6, 0.9, 0.6] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            aria-hidden
            className="pointer-events-none absolute bottom-0 right-1/4 h-48 w-48 rounded-full blur-3xl"
            style={{ background: "#8CC63F1f" }}
            animate={{ x: [0, 20, 0], y: [0, -15, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          />
        </>
      )}

      {/* icon pops in, with a ring that ripples out */}
      <div className="relative">
        {!reduce && (
          <motion.span
            aria-hidden
            className="absolute inset-0 rounded-full border-2"
            style={{ borderColor: BRAND }}
            initial={{ scale: 1, opacity: 0.5 }}
            animate={{ scale: 1.9, opacity: 0 }}
            transition={{ duration: 1.6, ease: "easeOut", delay: 0.35, repeat: 2, repeatDelay: 0.4 }}
          />
        )}
        <motion.div
          className="relative flex h-20 w-20 items-center justify-center rounded-full shadow-lg"
          style={{ background: BRAND }}
          {...(reduce
            ? {}
            : { initial: { scale: 0.4, opacity: 0, rotate: -12 }, animate: { scale: 1, opacity: 1, rotate: 0 }, transition: { type: "spring", stiffness: 260, damping: 16 } })}
        >
          <Icon className="h-9 w-9 text-white" strokeWidth={1.8} />
        </motion.div>
      </div>

      <h1 className="relative text-[34px] font-bold leading-tight text-[#6E78FF] sm:text-5xl">
        <motion.span className="inline-block" {...rise(0.25)}>
          {lead}
        </motion.span>
        {name && (
          <>
            <br />
            <span className="inline-block" aria-label={name}>
              {name.split("").map((ch, i) => (
                <motion.span
                  key={i}
                  aria-hidden
                  className="inline-block bg-gradient-to-r from-[#6E78FF] to-[#9B6BFF] bg-clip-text text-transparent"
                  {...(reduce
                    ? {}
                    : { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5, ease, delay: 0.55 + i * 0.05 } })}
                >
                  {ch}
                </motion.span>
              ))}
            </span>
          </>
        )}
      </h1>

      <motion.p className="relative text-sm text-muted-foreground" {...rise(name ? 0.95 : 0.6)}>
        {subtitle}
      </motion.p>

      <motion.div className="relative flex flex-col items-center gap-5 pt-2" {...rise(name ? 1.2 : 0.85)}>
        <Button onClick={next} className="w-[300px] bg-[#6E78FF] hover:bg-[#6E78FF]/90">
          Continue
        </Button>
        <button
          onClick={back}
          className="cursor-pointer text-xs font-semibold tracking-wide text-foreground underline underline-offset-4 transition-colors hover:text-[#6E78FF]"
        >
          BACK
        </button>
      </motion.div>
    </div>
  );
}
