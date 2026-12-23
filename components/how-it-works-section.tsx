"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";

const steps = [
  {
    number: 1,
    image: null,
    title: "Complete a Quick Pre-Screening",
    description:
      "Fill out a short questionnaire to check your eligibility for treatment.",
  },
  {
    number: 2,
    image: "/works2-laptop.jpg",
    title: "Book an Appointment",
    description:
      "Choose a time that suits you, in-clinic or via telehealth.",
  },
  {
    number: 3,
    image: "/works3-consult.jpg",
    title: "Consult with a Qualified Doctor",
    description:
      "Speak with an experienced doctor to assess your needs.",
  },
  {
    number: 4,
    image: "/works4-parcel.jpg",
    title: "Access Your Treatment",
    description:
      "Pick up your treatment discreetly from our partner pharmacy or have it delivered to your door.",
  },
  {
    number: 5,
    image: "/support-2k.webp",
    title: "Ongoing Support",
    description:
      "We're here for follow-ups, adjustments, and continued care whenever you need it.",
  },
];

// The visible screen is a real, unfilled mobile capture of /booking.
// The mask follows the bezel in the 2720 x 1530 source, including the notch.
function BookingPhone() {
  return (
    <div className="absolute inset-0 scale-[1.28]" aria-hidden="true">
      <Image src="/check-in-2k.webp" alt="" fill sizes="(max-width: 639px) 100vw, 355px" className="object-cover" />
      <svg viewBox="0 0 2720 1530" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 size-full">
        <defs>
          <clipPath id="kindwell-phone-display">
            <path d="M1190 287 H1234 Q1241 287 1241 296 Q1241 323 1267 323 H1452 Q1478 323 1478 296 Q1478 287 1486 287 H1528 Q1579 287 1579 342 V1205 Q1579 1260 1528 1260 H1191 Q1141 1260 1141 1205 V342 Q1141 287 1190 287Z" />
          </clipPath>
        </defs>
        <g clipPath="url(#kindwell-phone-display)">
          <rect x="1141" y="287" width="438" height="975" fill="#6E78FF" />
          <image href="/booking-mobile-screen.png" x="1141" y="323" width="438" height="939" preserveAspectRatio="none" />
        </g>
      </svg>
    </div>
  );
}

export function HowItWorksSection() {
  const list = useRef<HTMLOListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const row = list.current;
    if (!row) return;
    const update = () => {
      const start = row.scrollLeft <= 1;
      const end = row.scrollWidth - row.clientWidth - row.scrollLeft <= 1;
      setEdges((prev) => prev.start === start && prev.end === end ? prev : { start, end });
    };
    const observer = new ResizeObserver(update);
    observer.observe(row);
    row.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      row.removeEventListener("scroll", update);
    };
  }, []);

  const move = (direction: number) => {
    const row = list.current;
    if (!row) return;
    const [first, second] = row.children;
    const interval = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    row.scrollBy({ left: direction * interval });
  };

  return (
    <section
      id="how-it-works"
      aria-labelledby="step-heading"
      className="scroll-mt-[81px] bg-[linear-gradient(180deg,#fff_0%,#dddfff_25%,#d8dbff_47%,#fdf0e4_100%)] pt-20 pb-24 md:py-36"
    >
      <div className="mx-auto max-w-[1360px] px-4 lg:px-5">
        <div className="mb-9 text-center md:mb-16">
          <h2 id="step-heading" className="text-4xl font-normal text-[#1F2937] md:text-6xl">
            How it <span className="text-secondary italic font-normal">works</span>
          </h2>
          <p className="mx-auto mt-3 max-w-3xl text-center text-base text-balance text-[#4B5563] md:text-xl">
            Know what to expect at Kindwell, from your first booking to ongoing reviews and every check-in in between.
          </p>
        </div>
        {/* Phones: one card, centred. The side padding (half the row minus half a card) lets the first and last card centre too. */}
        <ol
          id="consultation-steps"
          ref={list}
          tabIndex={0}
          aria-label="Five steps to care"
          className="grid snap-x snap-mandatory auto-cols-[min(78vw,310px)] grid-flow-col gap-4 overflow-x-auto rounded-[28px] max-sm:-mx-4 max-sm:rounded-none max-sm:px-[calc(50%+16px-min(39vw,155px))] motion-safe:scroll-smooth [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-700 sm:auto-cols-[44%] md:auto-cols-[31%] lg:grid-cols-5 lg:gap-3 xl:gap-5 [&::-webkit-scrollbar]:hidden"
        >
          {steps.map((step) => (
            <li key={step.number} className="min-w-0 snap-center sm:snap-start">
              <Card className="h-full gap-0 rounded-[28px] border-0 bg-white py-0 shadow-none">
                <CardContent className="p-3 pb-6 text-center xl:p-3.5 xl:pb-7">
                  <div className="relative aspect-[3/2] overflow-hidden rounded-[18px]">
                    {step.image ? (
                      <Image src={step.image} alt="" fill sizes="(max-width: 639px) 84vw, (max-width: 1023px) 44vw, 245px" className="object-cover" />
                    ) : (
                      <BookingPhone />
                    )}
                  </div>
                  <span aria-hidden="true" className="mx-auto mt-5 mb-4 grid size-9 place-items-center rounded-full bg-[#565ADE] text-sm font-bold text-white">
                    {step.number}
                  </span>
                  <h3 className="text-lg leading-tight font-bold text-balance text-[#2F2F2F] lg:min-h-[2.5em] lg:text-base xl:text-lg">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-[15px] leading-6 text-pretty text-[#555] lg:text-sm xl:text-[15px]">
                    {step.description}
                  </p>
                </CardContent>
              </Card>
            </li>
          ))}
        </ol>
        <div className="mt-5 flex justify-center gap-3 lg:hidden">
          {([-1, 1] as const).map((direction) => (
            <button
              key={direction}
              type="button"
              aria-label={direction < 0 ? "Previous step" : "Next step"}
              aria-controls="consultation-steps"
              disabled={direction < 0 ? edges.start : edges.end}
              onClick={() => move(direction)}
              className="grid size-11 place-items-center rounded-full bg-white text-[#474EC2] shadow-sm hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 disabled:opacity-40"
            >
              {direction < 0 ? <ChevronLeft aria-hidden="true" /> : <ChevronRight aria-hidden="true" />}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
