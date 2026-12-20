import { Footer } from "@/components/footer";

export const metadata = { title: "Terms and conditions" };

// shortcut: generic placeholder text (Raihan, 16 Dec); replace with the wording Kindwell supplies
const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "About these terms",
    body: [
      "These terms apply when you book or attend a consultation with Kindwell Clinic, face to face or by telehealth. By booking, you agree to them.",
    ],
  },
  {
    title: "Fees and payment",
    body: [
      "Consultation fees are shown on our website and charged in full when you book.",
      "Prices may change. The price shown when you book is the price you pay for that appointment.",
    ],
  },
  {
    title: "Medicare rebates",
    body: [
      "Eligible Medicare cardholders can claim a rebate on face-to-face consultations. The \"your cost after rebate\" figures on our website are a guide only. Medicare sets rebate amounts and reviews them each year.",
      "Initial telehealth consultations are not eligible for a Medicare rebate. A rebate may apply to a telehealth review if you have had a face-to-face consultation with us in the last 12 months.",
      "Rebates are paid by Medicare, not by Kindwell.",
    ],
  },
  {
    title: "Cancellations and rescheduling",
    body: [
      "If you need to cancel or move your appointment, please contact us as early as possible so we can offer the time to another patient.",
      "Late cancellations and missed appointments may not be refunded.",
    ],
  },
  {
    title: "Refunds",
    body: [
      "If we cancel or reschedule your appointment and you can't attend the new time, we will refund your fee in full.",
      "Refunds are paid back to the card used to book.",
    ],
  },
  {
    title: "Telehealth consultations",
    body: [
      "Telehealth consultations are for patients located in Australia. Please be somewhere private, with a working phone or device, at your appointment time.",
      "Your doctor may ask you to book a face-to-face consultation if telehealth isn't suitable for your care.",
    ],
  },
  {
    title: "Treatment",
    body: [
      "Every patient receives an individual assessment. Treatment is only recommended or prescribed where it is clinically appropriate, and booking a consultation does not guarantee a prescription.",
    ],
  },
  {
    title: "Your information",
    body: [
      "We collect and store your personal and health information to provide your care, in line with Australian privacy law.",
    ],
  },
  {
    title: "Changes to these terms",
    body: ["We may update these terms from time to time. The version on this page is the current one."],
  },
];

export default function TermsPage() {
  return (
    <>
      <main className="bg-[#FBF3EE] pt-[81px]">
        <div className="container mx-auto max-w-3xl px-4 py-16 md:py-24">
          <p className="mb-6 text-sm text-[#9CA3AF]">Draft for review. Kindwell will supply the final consent and pricing terms.</p>
          <h1 className="text-4xl text-[#1F2937] md:text-5xl">Terms and conditions</h1>
          {SECTIONS.map((s) => (
            <section key={s.title} className="mt-10">
              <h2 className="text-2xl text-[#1F2937]">{s.title}</h2>
              {s.body.map((p) => (
                <p key={p} className="mt-3 leading-relaxed text-[#4B5563]">
                  {p}
                </p>
              ))}
            </section>
          ))}
          <section className="mt-10">
            <h2 className="text-2xl text-[#1F2937]">Contact us</h2>
            <p className="mt-3 leading-relaxed text-[#4B5563]">
              Kindwell Clinic, 381 Smith Street, Fitzroy VIC 3065
              <br />
              <a href="tel:0399896930" className="underline">
                03 9989 6930
              </a>{" "}
              ·{" "}
              <a href="mailto:clinic@kindwell.com.au" className="underline">
                clinic@kindwell.com.au
              </a>
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
