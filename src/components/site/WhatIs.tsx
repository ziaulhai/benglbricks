import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const DEFAULTS = {
  title_prefix: "Your Obsessions Deserve Better Than a",
  title_highlight: "Saved Image.",
  title_suffix: "",
  body: "Bengal Bricks turns the things you love into physical, buildable brick art. Your favorite album cover. That movie poster you still think about. An anime character. A pop culture moment. A personal photo from your gallery. We convert it into a mosaic-style brick art kit you can build, display, gift, and flex.",
  footer_prefix: "Because",
  footer_highlight: "building it yourself",
  footer_suffix: "hits different.",
  background_color: null as string | null,
};

export function WhatIs() {
  const [c, setC] = useState<any>(DEFAULTS);
  useEffect(() => {
    supabase.from("whatis_content").select("*").limit(1).then(({ data }) => {
      if (data?.[0]) setC({ ...DEFAULTS, ...data[0] });
    });
  }, []);
  return (
    <section className="py-16 md:py-24 bg-card" style={c.background_color ? { background: c.background_color } : undefined}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6">
          {c.title_prefix} <span className="text-brand">{c.title_highlight}</span> {c.title_suffix}
        </h2>
        <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
          {c.body}
        </p>
        <p className="mt-8 text-xl sm:text-2xl font-bold">
          {c.footer_prefix} <span className="text-brand">{c.footer_highlight}</span> {c.footer_suffix}
        </p>
      </div>
    </section>
  );
}
