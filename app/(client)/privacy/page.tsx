import { Footer } from "@/components/footer";

export const metadata = {
  title: "Privacy policy",
  description: "How Kindwell Clinic handles personal and health information, and how to access or correct your records.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <>
      <main className="bg-[#FBF3EE] pt-[81px]">
        <article className="mx-auto max-w-3xl px-5 py-16 leading-relaxed text-[#374151] md:py-24 md:text-lg">
          <h1 className="text-4xl text-[#1F2937] md:text-5xl">Kindwell Clinic – Privacy Policy</h1>
          <p className="mt-4">Draft for review · 16 December 2026</p>
          <section className="mt-10 space-y-4">
            <h2 className="text-2xl font-semibold text-[#1F2937]">1. About this policy</h2>
            <p>Tripharma Co. Pty Ltd (ABN 86 668 164 314), trading as Kindwell Clinic ("Kindwell", "we", "us"), is committed to protecting your privacy. We handle personal and health information in line with the Privacy Act 1988 (Cth) and the Australian Privacy Principles. Questions about this policy can be sent to <a className="underline underline-offset-4" href="mailto:clinic@kindwell.com.au">clinic@kindwell.com.au</a>.</p>
          </section>
          <section className="mt-10 space-y-4">
            <h2 className="text-2xl font-semibold text-[#1F2937]">2. Information we collect</h2>
            <p>We collect information needed to provide your care, including:</p>
            <ul className="list-disc space-y-1 pl-6">
              <li>your name, date of birth, gender, address, phone number and email</li>
              <li>emergency contact details</li>
              <li>Medicare number and Individual Healthcare Identifier (IHI)</li>
              <li>your medical history, current medications, health summaries from your GP, and notes from your consultations</li>
              <li>appointment, payment and billing records</li>
              <li>anything you tell us in forms, emails, messages or calls</li>
            </ul>
            <p>We usually collect this directly from you, through our website, booking system, intake forms, and consultations. With your consent, or where the law permits, we may also collect information from your GP or other healthcare providers.</p>
            <p>We don't record phone or telehealth consultations.</p>
          </section>
          <section className="mt-10 space-y-4">
            <h2 className="text-2xl font-semibold text-[#1F2937]">3. Can I stay anonymous?</h2>
            <p>Because we must keep accurate clinical records, we can't provide care to patients anonymously or under a pseudonym.</p>
          </section>
          <section className="mt-10 space-y-4">
            <h2 className="text-2xl font-semibold text-[#1F2937]">4. How we use your information</h2>
            <p>We use your information to:</p>
            <ul className="list-disc space-y-1 pl-6">
              <li>assess you, provide your care and keep your clinical records</li>
              <li>book and manage your appointments and take payments</li>
              <li>process Medicare rebates where you're eligible</li>
              <li>issue prescriptions and send script tokens to you or your chosen pharmacy</li>
              <li>coordinate your care with your GP or other providers, with your consent</li>
              <li>check real-time prescription monitoring systems, for your safety only</li>
              <li>respond to your enquiries and complaints</li>
              <li>meet our obligations under law and protect anyone's health or safety</li>
            </ul>
          </section>
          <section className="mt-10 space-y-4">
            <h2 className="text-2xl font-semibold text-[#1F2937]">5. Who we share your information with</h2>
            <p>We only share your information where it's needed for your care, where you've consented, or where the law requires or permits it. This may include:</p>
            <ul className="list-disc space-y-1 pl-6">
              <li>the doctors involved in your care</li>
              <li>your GP and other healthcare providers</li>
              <li>the pharmacy you choose to fill your prescription</li>
              <li>Medicare and other government bodies or regulators</li>
              <li>service providers who help us run the clinic (see section 6)</li>
            </ul>
            <p>We never sell your personal information, and we don't use it for marketing.</p>
          </section>
          <section className="mt-10 space-y-4">
            <h2 className="text-2xl font-semibold text-[#1F2937]">6. Systems we use</h2>
            <p>We use trusted third-party platforms to run the clinic, including:</p>
            <ul className="list-disc space-y-1 pl-6">
              <li>Square, for appointment bookings</li>
              <li>MediRecords, for clinical records</li>
              <li>Jotform, for patient intake forms</li>
              <li>Stripe, for online payments</li>
            </ul>
            <p>Some of these providers may store or process information outside Australia. Where this happens, we take reasonable steps to ensure your information is protected to a standard consistent with the Australian Privacy Principles.</p>
          </section>
          <section className="mt-10 space-y-4">
            <h2 className="text-2xl font-semibold text-[#1F2937]">7. Security and retention</h2>
            <p>We take reasonable steps to protect your information from misuse, loss, and unauthorised access or disclosure, including restricted staff access and password-protected systems. We keep health records for as long as the law requires, and securely destroy or de-identify information we no longer need.</p>
          </section>
          <section className="mt-10 space-y-4">
            <h2 className="text-2xl font-semibold text-[#1F2937]">8. Accessing and correcting your information</h2>
            <p>You can ask to see or correct the information we hold about you by emailing <a className="underline underline-offset-4" href="mailto:clinic@kindwell.com.au">clinic@kindwell.com.au</a>. We may need to confirm your identity first. We'll respond within 30 days. In limited cases permitted by law, we may refuse access, and if so we'll explain why.</p>
          </section>
          <section className="mt-10 space-y-4">
            <h2 className="text-2xl font-semibold text-[#1F2937]">9. Complaints</h2>
            <p>If you have a concern about how we've handled your information, email <a className="underline underline-offset-4" href="mailto:clinic@kindwell.com.au">clinic@kindwell.com.au</a> or call <a className="underline underline-offset-4" href="tel:0399896930">(03) 9989 6930</a>. We'll investigate and respond within 30 days. If you're not satisfied with our response, you can contact the Office of the Australian Information Commissioner (OAIC) at <a className="underline underline-offset-4" href="https://www.oaic.gov.au/">oaic.gov.au</a>.</p>
          </section>
          <section className="mt-10 space-y-4">
            <h2 className="text-2xl font-semibold text-[#1F2937]">10. Changes to this policy</h2>
            <p>We may update this policy from time to time. The current version will always be on our website.</p>
          </section>
        </article>
      </main>
      <Footer />
    </>
  );
}
