import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const DEFAULT_STEPS = [
  { title: "Choose Your Art", description: "Pick from our pre-designed collection or upload your own image." },
  { title: "Send 50% Advance", description: "Pay the booking advance to secure your pre-order slot." },
  { title: "Submit Your Details", description: "Fill up the pre-order form with your payment reference." },
  { title: "We Confirm Your Slot", description: "Once verified, we'll contact you directly and confirm your order." },
  { title: "Build, Display, Flex", description: "Receive your kit, build it piece by piece, and show it off." },
];

export function HowItWorks() {
  const [heading, setHeading] = useState("How It Works");
  const [bg, setBg] = useState<string | null>(null);
  const [steps, setSteps] = useState<{ title: string; description: string }[]>(DEFAULT_STEPS);

  useEffect(() => {
    supabase.from("howitworks_content").select("*").limit(1).then(({ data }) => {
      if (data?.[0]) { setHeading(data[0].heading); setBg(data[0].background_color); }
    });
    supabase.from("howitworks_steps").select("*").eq("visible", true).order("display_order").then(({ data }) => {
      if (data && data.length) setSteps(data);
    });
  }, []);

  return (
    <section id="how" className="py-16 md:py-24 bg-card scroll-mt-20" style={bg ? { background: bg } : undefined}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-center mb-12">{heading}</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {steps.map((s, i) => (
            <div key={i} className="card-soft p-6 relative">
              <div className="text-5xl font-bold text-brand/20 absolute top-3 right-4">{String(i + 1).padStart(2, "0")}</div>
              <div className="font-bold text-lg mb-2 mt-2">{s.title}</div>
              <p className="text-sm text-muted-foreground">{s.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
