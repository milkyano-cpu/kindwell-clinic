import { ContactButton } from "@/components/contact-button";
import { Button } from "@/components/ui/button";

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      className="shrink-0"
      width="26"
      height="21"
      viewBox="0 0 26 21"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="11" cy="10.5" r="10.5" fill="#FF8D54" />
      <path
        d="M23.8874 0L11.0085 12.7956L6.11264 7.9314L4.5 9.53361L11.0085 16L25.5 1.60221L23.8874 0Z"
        fill="black"
      />
    </svg>
  );
}

const checklistItems = [
  "Kind, confidential care without stigma or judgement",
  "Consultations with a qualified doctor",
  "Kindwell is with you every step - from consultation to discreet delivery or pickup of your treatment",
];

export function SpeakTeamSection() {
  return (
    <section aria-label="Care at Kindwell" className="relative isolate overflow-hidden bg-white">
      <div className="absolute inset-x-0 bottom-0 -z-10 h-[470px] md:h-[min(100%,max(640px,66.67vw))]">
        <img
          src="/stock-two-laughing-in-ocean.jpg"
          alt="Two people laughing together in the ocean"
          className="absolute inset-0 size-full object-cover object-[53%_center]"
        />
        <div className="absolute inset-x-0 top-0 h-[48%] bg-gradient-to-b from-white via-white/85 to-transparent md:h-[420px]" />
        <div className="absolute inset-x-0 bottom-0 h-[23%] bg-gradient-to-b from-transparent via-white/60 to-white md:h-[min(25%,20rem)]" />
      </div>
      <div className="mx-auto flex min-h-[max(620px,66.67vw)] max-w-7xl flex-col items-center gap-7 px-6 pt-8 pb-[370px] md:gap-8 md:pt-[clamp(3rem,6vw,7rem)] md:pb-[500px] xl:pb-[575px]">
        <ul className="grid gap-4 font-bold text-[#1F2937] md:grid-cols-3 md:gap-6 md:text-center">
          {checklistItems.map((text) => (
            <li key={text} className="flex items-center gap-3 leading-snug md:max-w-[320px] md:flex-col md:gap-2">
              <CheckIcon />
              <span>{text}</span>
            </li>
          ))}
        </ul>
        <Button asChild className="h-14 w-full max-w-[400px] rounded-xl text-lg font-semibold">
          <ContactButton>Speak to our team</ContactButton>
        </Button>
      </div>
    </section>
  );
}
