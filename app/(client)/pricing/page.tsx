import { PricingSection } from "@/components/pricing-section";
import { Footer } from "@/components/footer";

export const metadata = { title: "Consultation fees | Kindwell Clinic" };

// Separate pricing page Davin asked for (10 Dec); same cards as the homepage section
export default function PricingPage() {
  return (
    <>
      <main className="pt-[81px]">
        <PricingSection />
      </main>
      <Footer />
    </>
  );
}
