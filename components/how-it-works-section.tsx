import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";

const steps = [
  {
    number: 1,
    image: "/works1.png",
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
    image: "/works2.png",
    title: "Ongoing Support",
    description:
      "We're here for follow-ups, adjustments, and continued care whenever you need it.",
  },
];

export function HowItWorksSection({ compact = false }: { compact?: boolean }) {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-[81px] bg-[linear-gradient(180deg,#fff_0%,#dddfff_25%,#d8dbff_47%,#fdf0e4_100%)] pt-20 pb-24 md:py-36"
    >
      <div className="mx-auto max-w-6xl px-4">
        <div className="mb-12 text-center md:mb-16">
          <h2 className="text-4xl font-normal text-[#1F2937] md:text-6xl">
            How it <span className="text-secondary italic font-normal">works</span>
          </h2>
          <p className="mx-auto mt-3 max-w-3xl text-center text-base text-balance text-[#4B5563] md:text-xl">
            Know what to expect at Kindwell, from your first booking to ongoing reviews and every check-in in between.
          </p>
        </div>
        <ol className={compact
          ? "flex flex-wrap justify-center gap-4"
          : "grid grid-cols-1 justify-items-center gap-6 sm:grid-cols-2 lg:grid-cols-6 lg:gap-8"}>
          {steps.map((step) => (
            <li key={step.number} className={compact
              ? "w-full max-w-[355px] sm:w-[45%] md:w-[30%] lg:flex-1"
              : "w-full max-w-[355px] sm:last:col-span-2 lg:col-span-2 lg:first:col-start-2"}>
              <StepCard step={step} compact={compact} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function StepCard({ step, compact }: { step: typeof steps[number]; compact: boolean }) {
  return (
    <Card className="h-full gap-0 rounded-[32px] border-0 bg-white py-0 shadow-none">
      <CardContent className={compact ? "p-3.5 pb-6 text-center" : "p-5 pb-8 text-center"}>
        <div className={compact ? "relative aspect-[4/3] overflow-hidden rounded-3xl" : "relative h-[185px] overflow-hidden rounded-3xl"}>
          <Image src={step.image} alt={step.title} fill sizes="(max-width: 640px) 90vw, 355px" className="object-cover" />
        </div>
        <span aria-hidden="true" className="mx-auto mt-5 mb-4 grid size-9 place-items-center rounded-full bg-[#5B5FE8] text-sm font-bold text-white">
          {step.number}
        </span>
        <h3 className={compact ? "text-lg leading-tight font-bold text-[#2F2F2F]" : "text-xl leading-tight font-bold text-[#2F2F2F]"}>
          {step.title}
        </h3>
        <p className={compact ? "mt-3 text-sm leading-6 text-[#555]" : "mt-3 text-base leading-6 text-[#555]"}>
          {step.description}
        </p>
      </CardContent>
    </Card>
  );
}
