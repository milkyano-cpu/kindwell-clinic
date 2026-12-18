import { CircleCheck, Phone } from "lucide-react";
import { ContactButton } from "@/components/contact-button";
import { FAQSection } from "@/components/faq-section";
import { Footer } from "@/components/footer";
import { HowItWorksSection } from "@/components/how-it-works-section";
import { PricingSection } from "@/components/pricing-section";
import type { ServiceType } from "@/lib/booking/types";

const services = {
  "alternative-medicine": {
    name: "Alternative Medicine",
    heading: <><em className="text-secondary">Alternative</em> medicine, your way</>,
    intro: "Kindwell connects you with a qualified doctor for treatment that looks at your whole wellbeing, not just one symptom. See us at the clinic or from the comfort of home.",
    question: <>What is <em className="text-secondary">alternative</em> medicine?</>,
    paragraphs: [
      "Alternative medicine considers your physical health, mental wellbeing and lifestyle together. It works alongside your usual care, never as a replacement for advice from your regular GP or specialist.",
      "Your doctor takes the time to understand your history and goals, then works with you on a personalised treatment plan if clinically appropriate.",
    ],
  },
  "smoking-cessation": {
    name: "Smoking Cessation",
    heading: <><em className="text-secondary">Quit</em> smoking, with support</>,
    intro: "Ready to quit? Our doctors build a quit plan around your smoking history and goals, with treatment options if clinically appropriate and follow-ups to keep you on track.",
    question: <>How our <em className="text-secondary">quit</em> support works</>,
    paragraphs: [
      "Quitting is easier with a plan and someone in your corner. Your first consult covers your smoking history, what you have tried before and what you want to achieve.",
      "Your doctor then puts together a quit plan, which may include prescribed treatment if clinically appropriate, with review consults to adjust it as you go.",
    ],
  },
};

const support = [
  ["Quitting for the first time", "A clear plan from day one."],
  ["Getting back on track", "Support after a slip or relapse."],
  ["Cutting down nicotine", "Step-by-step help to reduce and stop."],
  ["Staying quit", "Reviews to keep you going long term."],
];

const benefits = [
  "Kind, confidential care without stigma or judgement",
  "Consultations with a qualified doctor",
  "In person at our clinic or by telehealth",
  "Brand agnostic, with no charge to release your script token to another pharmacy",
  "No charge to cancel or reschedule with at least 24 hours’ notice. Just call the clinic",
  "A GP health summary is not required, but highly recommended",
];

function QuitSupport() {
  return (
    <section className="bg-[#EDF1FF] px-4 py-16 md:py-24">
      <h2 className="text-center text-4xl md:text-5xl">Who it’s <em className="text-secondary">for</em></h2>
      <ul className="mx-auto mt-12 grid max-w-[1120px] gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {support.map(([title, description]) => (
          <li key={title} className="rounded-3xl bg-white p-6">
            <span className="mb-4 grid size-11 place-items-center rounded-xl bg-[#FDE9D9]">
              <CircleCheck aria-hidden="true" className="fill-secondary text-white" />
            </span>
            <h3 className="text-xl font-semibold">{title}</h3>
            <p className="mt-2 text-[#4B5563]">{description}</p>
          </li>
        ))}
      </ul>
      <p className="mt-7 text-center text-sm text-[#4B5563]">
        Whether a treatment is suitable for you is always a clinical decision made with your doctor.
      </p>
    </section>
  );
}

export function ServicePage({ service }: { service: ServiceType }) {
  const copy = services[service];
  return (
    <>
      <main className="pt-[81px] text-[#1F2937]">
        <section className="bg-gradient-to-b from-white to-[#DEE1FF]">
          <div className="mx-auto grid max-w-6xl items-center gap-9 px-5 py-14 md:grid-cols-2 md:gap-12 md:py-24">
            <div>
              <p className="mb-4 text-xs font-semibold tracking-widest text-[#474EC2] uppercase">{copy.name} · Face to face or telehealth</p>
              <h1 className="text-[clamp(2.5rem,5vw,4rem)] leading-[1.1]">{copy.heading}</h1>
              <p className="mt-6 text-lg text-[#4B5563] md:text-xl">{copy.intro}</p>
              <div className="mt-8 grid gap-4 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
                <a href={`/booking?service=${service}`} className="grid h-14 place-items-center rounded-xl bg-secondary text-lg font-semibold text-white hover:bg-[#E97740]">
                  Book Now
                </a>
                <ContactButton className="flex h-14 items-center justify-center gap-2 rounded-xl border-2 border-current font-semibold hover:bg-white/50">
                  <Phone size={17} aria-hidden="true" /> Call (03) 9989 6930
                </ContactButton>
              </div>
            </div>
            <img src="/main-hero.png" alt="Two people walking together near the beach" className="aspect-[4/3] w-full rounded-[28px] object-cover shadow-xl" />
          </div>
        </section>
        <section className="mx-auto max-w-[830px] px-5 py-16 md:py-24">
          <h2 className="mb-5 text-4xl leading-tight md:text-5xl">{copy.question}</h2>
          {copy.paragraphs.map((text) => <p key={text} className="mt-5 text-lg leading-relaxed text-[#4B5563] md:text-xl">{text}</p>)}
        </section>
        {service === "smoking-cessation" && <QuitSupport />}
        <HowItWorksSection compact />
        <PricingSection only={service} />
        <section className="mx-auto grid max-w-6xl gap-8 px-5 py-16 md:grid-cols-2 md:py-24">
          <h2 className="text-4xl md:text-5xl">Why <em className="text-secondary">Kindwell</em></h2>
          <ul className="space-y-4 text-lg text-[#374151]">
            {benefits.map((text) => (
              <li key={text} className="flex gap-3">
                <CircleCheck aria-hidden="true" className="mt-0.5 shrink-0 fill-secondary text-white" />{text}
              </li>
            ))}
          </ul>
        </section>
        <FAQSection />
      </main>
      <Footer />
    </>
  );
}
