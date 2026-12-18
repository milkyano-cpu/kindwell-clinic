import { ServicePage } from "@/components/service-page";

export const metadata = {
  title: "Smoking Cessation",
  description: "Explore support for quitting smoking, consultation fees and follow-up appointments at Kindwell Clinic in Fitzroy or by telehealth.",
  alternates: { canonical: "/services/smoking-cessation" },
};

export default function Page() {
  return <ServicePage service="smoking-cessation" />;
}
