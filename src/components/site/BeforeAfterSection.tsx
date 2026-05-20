import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

type BA = { id: string; original_url: string; brick_url: string; caption: string | null };

function Slider({ item }: { item: BA }) {
  const [pct, setPct] = useState(50);
  const ref = useRef<HTMLDivElement>(null);

  function move(clientX: number) {
    const rect = ref.current!.getBoundingClientRect();
    const x = Math.min(Math.max(clientX - rect.left, 0), rect.width);
    setPct((x / rect.width) * 100);
  }

  return (
    <div className="card-soft overflow-hidden">
      <div
        ref={ref}
        className="relative aspect-square select-none cursor-ew-resize touch-none"
        onMouseMove={(e) => e.buttons === 1 && move(e.clientX)}
        onMouseDown={(e) => move(e.clientX)}
        onTouchMove={(e) => move(e.touches[0].clientX)}
        onTouchStart={(e) => move(e.touches[0].clientX)}
      >
        <img src={item.brick_url} className="absolute inset-0 w-full h-full object-cover" alt="brick" />
        <div className="absolute inset-0 overflow-hidden" style={{ width: `${pct}%` }}>
          <img src={item.original_url} className="absolute inset-0 w-full h-full object-cover" style={{ width: `${100 / (pct / 100)}%`, maxWidth: "none" }} alt="original" />
        </div>
        <div className="absolute top-3 left-3 bg-black/70 text-white text-xs px-2 py-1 rounded-full">Original</div>
        <div className="absolute top-3 right-3 bg-brand text-brand-foreground text-xs px-2 py-1 rounded-full font-semibold">Brick Art</div>
        <div className="absolute top-0 bottom-0 w-1 bg-white shadow-lg" style={{ left: `${pct}%`, transform: "translateX(-50%)" }}>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-xl flex items-center justify-center text-brand font-bold">
            ⇆
          </div>
        </div>
      </div>
      {item.caption && <div className="p-4 text-sm font-medium text-center">{item.caption}</div>}
    </div>
  );
}

export function BeforeAfterSection() {
  const [items, setItems] = useState<BA[]>([]);
  useEffect(() => {
    supabase.from("before_after_items").select("*").eq("visible", true).order("display_order")
      .then(({ data }) => setItems((data as BA[]) || []));
  }, []);

  if (items.length === 0) return null;

  return (
    <section className="py-16 md:py-24">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3">See The Transformation</h2>
          <p className="text-muted-foreground">Slide to compare the original image with the Bengal Bricks version.</p>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          {items.map((it) => <Slider key={it.id} item={it} />)}
        </div>
      </div>
    </section>
  );
}
