import { Footer } from "@/components/footer";

export const metadata = { title: "Privacy policy" };

// shortcut: placeholder until Davin sends Kindwell's privacy policy (16 Dec call)
export default function PrivacyPage() {
  return (
    <>
      <main className="bg-[#FBF3EE] pt-[81px]">
        <div className="container mx-auto max-w-3xl px-4 py-16 md:py-24">
          <p className="mb-6 text-sm text-[#9CA3AF]">Placeholder. Final policy to be supplied by Kindwell Clinic.</p>
          <h1 className="text-4xl text-[#1F2937] md:text-5xl">Privacy policy</h1>
          <p className="mt-10 leading-relaxed text-[#4B5563]">
            Kindwell Clinic collects and stores your personal and health information to provide your care, in line with
            the Australian Privacy Principles. We only share it with the people involved in your care, or where the law
            requires us to.
          </p>
          <p className="mt-3 leading-relaxed text-[#4B5563]">
            To ask about or update the information we hold about you, contact us on{" "}
            <a href="tel:0399896930" className="underline">
              03 9989 6930
            </a>{" "}
            or{" "}
            <a href="mailto:clinic@kindwell.com.au" className="underline">
              clinic@kindwell.com.au
            </a>
            .
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
