"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    q: "How do I start the property search process?",
    a: "Begin by defining your budget and preferred locations. Our agents can help you explore areas, review options, and prepare necessary documents to ensure a smooth search and purchase process."
  },
  {
    q: "What documents are required to rent or buy a property?",
    a: "Typically, you'll need valid identification, proof of income or funds, bank statements, and rental history. For purchases, additional legal documents and pre-approval letters may be required."
  },
  {
    q: "How is a property's market value determined?",
    a: "We assess value through comprehensive location analysis, recent comparable sales data, property condition, current market demand, and professional appraisal to ensure accurate and realistic valuation."
  },
  {
    q: "Are there any hidden costs in transactions?",
    a: "We pride ourselves on transparency. Any potential costs—such as registration fees, taxes, legal charges, or maintenance dues—are clearly outlined before you commit."
  },
  {
    q: "How long does it typically take to close?",
    a: "Closing timelines vary but typically take 30-60 days for purchases, depending on documentation, inspections, financing approvals, and legal checks. Rentals can be finalized in 3-7 days."
  }
];

export default function FAQ() {
  return (
    <Accordion type="single" defaultValue="item-0" collapsible className="w-full">
      {faqs.map((faq, idx) => (
        <AccordionItem 
          key={idx} 
          value={`item-${idx}`}
          className="border border-white/5 hover:border-[#C9A84C]/30 transition-all duration-300 rounded-md mb-4 px-6"
        >
          <AccordionTrigger className="text-lg font-sans cursor-pointer hover:text-[#C9A84C] transition-colors no-underline hover:no-underline py-6">
            {faq.q}
          </AccordionTrigger>
          <AccordionContent className="font-sans text-sm md:text-base text-muted-foreground leading-relaxed pb-6">
            {faq.a}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

