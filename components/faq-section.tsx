import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    "question": "Do I need a referral?",
    "answer": "No referral is needed. However, a GP health summary is highly recommended, as it helps your doctor prescribe accurately."
  },
  {
    "question": "Is there a minimum age?",
    "answer": "Yes. You must be 18 years or older."
  },
  {
    "question": "Can I claim a Medicare rebate?",
    "answer": "Eligible Medicare cardholders can claim a rebate on selected Kindwell consultations. Face-to-face consultations are eligible. Initial telehealth consultations are not eligible. Telehealth reviews may be eligible if you’ve had a face-to-face consultation with us in the last 12 months. Rebates are $45.05 for consultations under 20 minutes and $87.10 for 20 minutes or longer (as at 1 July 2026). You pay the full fee when you book, and Medicare refunds the rebate to your bank account. Not sure if you qualify? Contact us and we'll check for you."
  },
  {
    "question": "Can I cancel or reschedule?",
    "answer": "Yes, at no charge with at least 24 hours' notice. Just call us on (03) 9989 6930. We'll do our best to accommodate changes with less notice, but we can't guarantee them."
  },
  {
    "question": "What if I miss my appointment?",
    "answer": "Your doctor will call you several times to try to reach you. If we still can't reach you, we can reschedule your appointment once, so your treatment stays on track. Repeated missed appointments may affect future bookings with the clinic."
  },
  {
    "question": "What if I'm not eligible for treatment?",
    "answer": "If your doctor decides you're not eligible, your fee is refunded in full. We process refunds within 24 hours."
  },
  {
    "question": "How much do my medications cost?",
    "answer": "The cost of your prescription depends on the product and quantity. If you have any concerns about the cost of your treatment, raise them with your doctor during your initial consultation, so they can help find the option most suitable for you."
  },
  {
    "question": "Can I use another pharmacy?",
    "answer": "Yes. We don't lock your prescriptions to any pharmacy. At your request, we can send your script to you or to the pharmacy of your choice, at no charge."
  }
];

export function FAQSection() {
  return (
    <section id="faq" className="scroll-mt-[81px] py-20 bg-gradient-to-b from-[#E9E8FB] to-[#EDF1FF] text-[#484EC2]">
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-center gap-6 px-4 md:flex-row md:gap-16">
        <div className="text-center flex justify-center items-center md:flex-1">
          <h2 className="text-4xl font-semibold mb-4">FAQs</h2>
        </div>

        <Accordion type="single" collapsible className="w-full space-y-4 max-w-xl md:flex-1">
          {faqs.map((faq, index) => (
            <AccordionItem
              key={index}
              value={`item-${index}`}
              className="bg-transparent border-b border-primary/60 px-2 md:px-6 stroke-primary"
            >
              <AccordionTrigger className="text-left font-semibold cursor-pointer">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-[#374151] text-base leading-relaxed">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
