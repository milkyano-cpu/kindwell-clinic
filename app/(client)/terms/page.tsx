import { Footer } from "@/components/footer";

export const metadata = {
  title: "Terms and conditions",
  description: "Kindwell Clinic's consultation fees, Medicare rebates, cancellations, refunds and telehealth terms.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <>
      <main className="bg-[#FBF3EE] pt-[81px]">
        <article className="mx-auto max-w-3xl px-5 py-16 leading-relaxed text-[#374151] md:py-24 md:text-lg">
          <h1 className="text-4xl text-[#1F2937] md:text-5xl">Terms and conditions</h1>
          <p className="mt-3 text-sm text-[#555D6C]">Last updated: <time dateTime="2026-12-21">21 December 2026</time></p>
          <section className="mt-10 space-y-4">
            <h2 className="text-2xl font-semibold text-[#1F2937]">About these terms</h2>
            <p>These terms apply when you book or attend a consultation with Kindwell Clinic (“Kindwell”, “we”, “us”), operated by Tripharma Co. Pty Ltd (ABN 86 668 164 314), face to face or by telehealth. By booking, you agree to them. You must be 18 years or older to book.</p>
          </section>
          <section className="mt-10 space-y-4">
            <h2 className="text-2xl font-semibold text-[#1F2937]">Fees and payment</h2>
            <p>Consultation fees are shown on our website and charged in full when you book. Prices may change, but the price shown when you book is the price you pay for that appointment. Consultation fees don’t include the cost of any medication.</p>
          </section>
          <section className="mt-10 space-y-4">
            <h2 className="text-2xl font-semibold text-[#1F2937]">Medicare rebates</h2>
            <p>Eligible Medicare cardholders can claim a rebate on selected consultations. Eligibility can depend on the type of consultation and the doctor you see.</p>
            <ul className="list-disc space-y-2 pl-6">
              <li>Face-to-face consultations are eligible.</li>
              <li>Initial telehealth consultations are not eligible.</li>
              <li>Telehealth reviews may be eligible if you’ve had a face-to-face consultation with us in the last 12 months.</li>
            </ul>
            <p>You pay the full fee when you book, and Medicare pays any rebate to your bank account. The “your cost after rebate” figures on our website are a guide only, as Medicare sets and reviews rebate amounts. If you’re not sure whether you qualify, contact us before you book.</p>
          </section>
          <section className="mt-10 space-y-4">
            <h2 className="text-2xl font-semibold text-[#1F2937]">Cancellations and rescheduling</h2>
            <p>You can cancel or reschedule at no charge with at least 24 hours’ notice by calling <a href="tel:0399896930" className="underline underline-offset-4">(03) 9989 6930</a>. If you cancel with this notice, we’ll refund your fee in full. With less notice, we’ll do our best to accommodate you, but we can’t guarantee it.</p>
          </section>
          <section className="mt-10 space-y-4">
            <h2 className="text-2xl font-semibold text-[#1F2937]">Missed appointments</h2>
            <p>Your doctor will call you several times to try to reach you. If we still can’t reach you, we can reschedule your appointment once. Repeated missed appointments may affect future bookings.</p>
          </section>
          <section className="mt-10 space-y-4">
            <h2 className="text-2xl font-semibold text-[#1F2937]">Refunds</h2>
            <p>We’ll refund your fee in full if your doctor decides you’re not eligible for treatment.</p>
            <p>We process refunds within 24 hours, to the card used to book. Please allow 3–5 business days for your bank to show the payment. Nothing in these terms limits your rights under the Australian Consumer Law.</p>
          </section>
          <section className="mt-10 space-y-4">
            <h2 className="text-2xl font-semibold text-[#1F2937]">Telehealth consultations</h2>
            <p>You must be in Australia at the time of your telehealth consultation. Please be somewhere private, with a working phone or device. Your doctor may ask you to book a face-to-face consultation if telehealth isn’t suitable for your care.</p>
          </section>
          <section className="mt-10 space-y-4">
            <h2 className="text-2xl font-semibold text-[#1F2937]">Treatment and prescriptions</h2>
            <p>Every patient is assessed individually. Treatment is only recommended or prescribed where clinically appropriate, and booking a consultation doesn’t guarantee a prescription. If you’re prescribed medication, you can use any pharmacy. We don’t charge to send your script to you or your chosen pharmacy.</p>
          </section>
          <section className="mt-10 space-y-4">
            <h2 className="text-2xl font-semibold text-[#1F2937]">Your information</h2>
            <p>We handle your personal and health information as set out in our <a href="/privacy" className="underline underline-offset-4">Privacy Policy</a>.</p>
          </section>
          <section className="mt-10 space-y-4">
            <h2 className="text-2xl font-semibold text-[#1F2937]">Changes to these terms</h2>
            <p>We may update these terms from time to time. The terms published when you book apply to that appointment.</p>
          </section>
          <section className="mt-10 space-y-4">
            <h2 className="text-2xl font-semibold text-[#1F2937]">Contact us</h2>
            <p>Kindwell Clinic, 381 Smith Street, Fitzroy VIC 3065</p>
            <p><a href="tel:0399896930" className="underline underline-offset-4">(03) 9989 6930</a> · <a href="mailto:clinic@kindwell.com.au" className="underline underline-offset-4">clinic@kindwell.com.au</a></p>
          </section>
        </article>
      </main>
      <Footer />
    </>
  );
}
