import { HeroSection } from "@/components/hero-section";
import { SpeakTeamSection } from "@/components/speak-team-section";
import { HowItWorksSection } from "@/components/how-it-works-section";
import { OfferSection } from "@/components/offer-section";
import { PricingSection } from "@/components/pricing-section";
import { FAQSection } from "@/components/faq-section";
import { Footer } from "@/components/footer";
import { FadeUp } from "@/components/animations/FadeUp";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <main className="pt-[81px]">
        <HeroSection />
        <SpeakTeamSection />
        <HowItWorksSection />

        <FadeUp delay={0.1}>
          <OfferSection />
        </FadeUp>

        <FadeUp delay={0.1}>
          <PricingSection />
        </FadeUp>

        <FadeUp delay={0.1}>
          <FAQSection />
        </FadeUp>
      </main>

      <Footer />
    </div>
  );
}
