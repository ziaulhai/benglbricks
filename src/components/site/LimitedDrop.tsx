import { useEffect, useState } from "react";
import { scrollToId } from "@/lib/preorder-store";
import { supabase } from "@/integrations/supabase/client";

const DEFAULTS = {
  title_prefix: "Only",
  title_highlight: "50 Sets",
  title_suffix: "in Our First Drop.",
  description: "This is not a full launch. This is our first-ever limited pre-order drop. We're opening only 50 slots to validate demand, prepare carefully, and give every order proper attention.",
  bullets: [
    "50% booking advance required",
    "Remaining 50% before delivery",
    "Limited to 50 sets only",
    "Orders confirmed after payment verification",
  ],
  cta_label: "Secure Your Set",
  background_color: null as string | null,
  image_url: null as string | null,
};

export function LimitedDrop() {
  const [c, setC] = useState<any>(DEFAULTS);

  useEffect(() => {
    supabase.from("limited_drop_content").select("*").limit(1).then(({ data }) => {
      if (data?.[0]) setC({ ...DEFAULTS, ...data[0] });
    });
  }, []);

  const bg = c.background_color || "var(--ink)";
  const cardStyle: React.CSSProperties = {
    background: c.image_url
      ? `linear-gradient(rgba(0,0,0,0.55), rgba(0,0,0,0.55)), url(${c.image_url}) center/cover`
      : bg,
  };

  return (
    <section className="py-16 md:py-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="rounded-3xl bg-ink text-background p-10 md:p-14 text-center relative overflow-hidden" style={cardStyle}>
          <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-brand/30 blur-3xl" />
          <div className="relative">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-5 text-background">
              {c.title_prefix} <span className="text-brand">{c.title_highlight}</span> {c.title_suffix}
            </h2>
            <p className="opacity-80 max-w-2xl mx-auto mb-8">{c.description}</p>
            <div className="grid sm:grid-cols-2 gap-3 max-w-xl mx-auto mb-8 text-left text-sm">
              {(c.bullets || []).map((t: string) => (
                <div key={t} className="flex items-start gap-2">
                  <span className="text-brand font-bold">✓</span><span>{t}</span>
                </div>
              ))}
            </div>
            <button onClick={() => scrollToId("preorder-form")} className="btn-brand rounded-full px-8 py-4 font-semibold text-base">
              {c.cta_label}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
