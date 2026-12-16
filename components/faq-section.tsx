import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "How much does Kindwell cost?",
    answer:
      "Our pricing varies by service and consultation type. Most consultations are eligible for Medicare rebates, significantly reducing your out-of-pocket costs. Eligible Medicare cardholders may claim a rebate of $45.05 for a 10-minute appointment or $87.10 for a 20-minute appointment (Medicare amounts as of 2027).",
  },
  {
    question: "When is payment for the consultation taken?",
    answer:
      "Payment is taken at the time of booking your consultation. We accept all major payment methods and will process your Medicare claim automatically where applicable.",
  },
  {
    question: "What are the ongoing costs for treatment?",
    answer:
      "Ongoing costs depend on your individual treatment plan. Review consultations for existing patients are 10 minutes, and eligible Medicare cardholders may claim a $45.05 rebate (Medicare amount as of 2027). We'll discuss all costs transparently during your consultation.",
  },
  {
    question: "Who is Kindwell for?",
    answer:
      "Kindwell supports patients who want to explore alternative treatment options, as well as people looking for support to quit smoking. Every patient receives an individual assessment, and treatment is only recommended where it’s clinically appropriate. Consultations are available face-to-face or by telehealth.",
  },
  // Davin (Kindwell), 8 Dec: new FAQ answers, text as sent
  {
    question: "Do I need a referral?",
    answer:
      "No referral is required to book with Kindwell. However, a recent health summary from your GP is helpful, as it gives your doctor a fuller picture of your medical history. To get started, simply book a consultation online.",
  },
  {
    question: "Can I claim a Medicare rebate?",
    answer:
      "Yes. Eligible Medicare cardholders can claim a rebate on their consultation fee. After the rebate, for example, an initial Alternative Medicine consultation comes to $31.90. Medicare reviews rebate amounts each year, so these figures may change. Different eligibility rules apply to telehealth appointments, and our team is happy to confirm whether you qualify.",
  },
  {
    question: "Can I use my preferred pharmacy?",
    answer:
      "Yes. Your prescription is issued electronically, so you can fill it at any pharmacy you choose. If you need your script token sent to another pharmacy, we’ll arrange this at no charge.",
  },
  {
    question:
      "What natural medicines are available through Kindwell and are they legal?",
    answer:
      "We offer a range of legal, evidence-based natural medicines including medicinal cannabis (where appropriate and legal), plant-based therapies, and smoking cessation treatments. All treatments are prescribed by qualified healthcare professionals in accordance with Australian regulations.",
  },
];

export function FAQSection() {
  return (
    <section id="faq" className="scroll-mt-[81px] py-20 bg-[#EDF1FF] text-primary">
      <div className="mx-auto flex w-full flex-col items-center justify-center gap-16 px-4 md:flex-row">
        <div className="text-center flex justify-center items-center w-xl">
          <h2 className="text-6xl md:text-4xl font-semibold mb-4">FAQ's</h2>
        </div>

        <Accordion type="single" collapsible className="space-y-4 max-w-xl">
          {faqs.map((faq, index) => (
            <AccordionItem
              key={index}
              value={`item-${index}`}
              className="bg-transparent border-b border-primary px-6 stroke-primary"
            >
              <AccordionTrigger className="text-left font-semibold cursor-pointer">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
