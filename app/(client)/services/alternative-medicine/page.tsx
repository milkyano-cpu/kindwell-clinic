import { ServicePage } from "@/components/service-page";

export const metadata = {
  title: "Alternative Medicine",
  description: "Learn about alternative medicine consultations with a Kindwell doctor in Fitzroy or by telehealth. See fees and book an appointment.",
  alternates: { canonical: "/services/alternative-medicine" },
};

export default function Page() {
  return <ServicePage service="alternative-medicine" />;
}
