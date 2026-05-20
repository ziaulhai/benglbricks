import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

type FAQ = { id: string; question: string; answer: string };

export function FAQSection() {
  const [items, setItems] = useState<FAQ[]>([]);
  useEffect(() => {
    supabase.from("faqs").select("*").eq("visible", true).order("display_order")
      .then(({ data }) => setItems((data as FAQ[]) || []));
  }, []);
  return (
    <section id="faq" className="py-16 md:py-24 scroll-mt-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-center mb-10">Questions, Answered.</h2>
        <Accordion type="single" collapsible className="space-y-3">
          {items.map((f) => (
            <AccordionItem key={f.id} value={f.id} className="card-soft px-5 border-0">
              <AccordionTrigger className="text-left font-semibold hover:no-underline">{f.question}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{f.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
