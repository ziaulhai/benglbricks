import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const DEFAULT_ITEMS = [
  { title: "Choose your design", description: "Pick from 100+ designs to build", image_url: null as string | null },
  { title: "Receive your kit", description: "Every kit includes bricks, baseplate and instructions", image_url: null as string | null },
  { title: "Build it brick by brick", description: "A 1-2 hour, easy to follow build", image_url: null as string | null },
  { title: "Display it your way", description: "Show it off in your space", image_url: null as string | null },
];

export function BuildSteps() {
  const [heading, setHeading] = useState("Build your mosaic in 4 steps");
  const [bg, setBg] = useState<string | null>(null);
  const [items, setItems] = useState<{ title: string; description: string; image_url: string | null }[]>(DEFAULT_ITEMS);

  useEffect(() => {
    supabase.from("buildsteps_content").select("*").limit(1).then(({ data }) => {
      if (data?.[0]) { setHeading(data[0].heading); setBg(data[0].background_color); }
    });
    supabase.from("buildsteps_items").select("*").eq("visible", true).order("display_order").then(({ data }) => {
      if (data && data.length) setItems(data as any);
    });
  }, []);

  const tilts = ["-rotate-3", "rotate-2", "-rotate-2", "rotate-3"];

  return (
    <section
      className="relative py-20 md:py-28 overflow-hidden"
      style={{ background: bg || "#ff471f" }}
    >
      {/* angled top/bottom edges */}
      <div className="absolute -top-px left-0 right-0 h-12 bg-background" style={{ clipPath: "polygon(0 0, 100% 0, 100% 0, 0 100%)" }} />
      <div className="absolute -bottom-px left-0 right-0 h-12 bg-background" style={{ clipPath: "polygon(0 100%, 100% 100%, 100% 0, 0 100%)" }} />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 relative">
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-center text-white mb-12">
          {heading}
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
          {items.map((s, i) => (
            <div key={i} className={`bg-white p-3 pb-6 shadow-2xl ${tilts[i % tilts.length]} hover:rotate-0 transition-transform duration-300`}>
              <div className="aspect-square w-full bg-muted overflow-hidden mb-3">
                {s.image_url ? (
                  <img src={s.image_url} alt={s.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">No image</div>
                )}
              </div>
              <div className="px-2">
                <div className="font-bold text-base sm:text-lg text-ink mb-1">{i + 1}. {s.title}</div>
                <p className="text-sm text-muted-foreground leading-relaxed">{s.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
