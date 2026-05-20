import { useEffect, useRef, useState } from "react";
import { scrollToId } from "@/lib/preorder-store";
import { supabase } from "@/integrations/supabase/client";

function HeroBeforeAfter({ before, after }: { before: string; after: string }) {
  const [pct, setPct] = useState(50);
  const [userInteracted, setUserInteracted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const startRef = useRef<number | null>(null);

  function move(clientX: number) {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = Math.min(Math.max(clientX - rect.left, 0), rect.width);
    setPct((x / rect.width) * 100);
  }

  function handlePointerDown(e: React.PointerEvent) {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    draggingRef.current = true;
    setUserInteracted(true);
    move(e.clientX);
  }
  function handlePointerMove(e: React.PointerEvent) {
    if (!draggingRef.current) return;
    move(e.clientX);
  }
  function handlePointerUp(e: React.PointerEvent) {
    draggingRef.current = false;
    try { (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId); } catch {}
  }

  // Gentle one-time hint nudge so visitors notice the slider, then stop
  useEffect(() => {
    if (userInteracted) return;
    let raf: number;
    const duration = 2400; // ms — single sweep then stop
    const tick = (t: number) => {
      if (startRef.current === null) startRef.current = t;
      const elapsed = t - startRef.current;
      const progress = Math.min(elapsed / duration, 1);
      // Smooth sine sweep: 50 -> 32 -> 50 -> 68 -> 50
      const next = 50 + Math.sin(progress * Math.PI * 2) * 15;
      setPct(next);
      if (progress < 1 && !draggingRef.current) {
        raf = requestAnimationFrame(tick);
      } else {
        setPct(50);
      }
    };
    const timeout = setTimeout(() => {
      raf = requestAnimationFrame(tick);
    }, 800);
    return () => {
      clearTimeout(timeout);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [userInteracted]);

  return (
    <div
      ref={ref}
      className="relative w-full h-full select-none cursor-ew-resize touch-none"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <img src={after} className="absolute inset-0 w-full h-full object-cover" alt="after" />
      <div className="absolute inset-0 overflow-hidden" style={{ width: `${pct}%` }}>
        <img src={before} className="absolute inset-0 h-full object-cover" style={{ width: `${100 / (pct / 100)}%`, maxWidth: "none" }} alt="before" />
      </div>
      <div className="absolute top-3 left-3 bg-black/70 text-white text-xs px-2 py-1 rounded-full">Before</div>
      <div className="absolute top-3 right-3 bg-brand text-brand-foreground text-xs px-2 py-1 rounded-full font-semibold">After</div>
      <div className="absolute top-0 bottom-0 w-1 bg-white shadow-lg pointer-events-none transition-[left] duration-75" style={{ left: `${pct}%`, transform: "translateX(-50%)" }}>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-xl flex items-center justify-center text-brand font-bold animate-pulse">⇆</div>
      </div>
      {!userInteracted && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/70 text-white text-xs px-3 py-1.5 rounded-full pointer-events-none">
          Drag to compare
        </div>
      )}
    </div>
  );
}

const DEFAULTS = {
  pill_text: "First-ever drop · Limited to 50",
  title_line1: "Build What You're",
  title_highlight: "Obsessed",
  title_line2: "With.",
  description: "Turn your favorite memories, fandoms, album covers, movie posters, characters, and personal photos into buildable mosaic brick art kits.",
  sub_note: "This is our first-ever pre-order drop. Only 50 sets available.",
  badges: ["1st Drop Ever", "Only 50 Sets", "50% Booking Advance", "Custom & Pre-Designed"],
  primary_cta: "Secure Your Set",
  secondary_cta: "Explore Designs",
  status_label: "Drop status",
  status_value: "Pre-orders OPEN",
  background_color: null as string | null,
  image_url: null as string | null,
};

export function Hero() {
  const [c, setC] = useState<any>(DEFAULTS);

  useEffect(() => {
    supabase.from("hero_content").select("*").limit(1).then(({ data }) => {
      if (data?.[0]) setC({ ...DEFAULTS, ...data[0] });
    });
  }, []);

  // split status_value into prefix + last word so last word gets brand color
  const statusParts = (c.status_value || "").trim().split(" ");
  const statusLast = statusParts.pop() || "";
  const statusPrefix = statusParts.join(" ");

  return (
    <section className="relative overflow-hidden" style={c.background_color ? { background: c.background_color } : undefined}>
      <div className="absolute inset-0 -z-10">
        <div className="absolute -top-32 -right-32 w-[28rem] h-[28rem] rounded-full bg-brand/20 blur-3xl" />
        <div className="absolute top-40 -left-24 w-80 h-80 rounded-full bg-brand/10 blur-3xl" />
      </div>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-16 md:pt-20 md:pb-24 grid md:grid-cols-2 gap-10 items-center">
        <div>
          <div className="inline-flex items-center gap-2 badge-brand rounded-full px-3 py-1 text-xs font-semibold mb-5">
            <span className="w-2 h-2 rounded-full bg-brand animate-pulse" /> {c.pill_text}
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold leading-[1.05] mb-5">
            {c.title_line1} <span className="text-brand">{c.title_highlight}</span> {c.title_line2}
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground mb-3 max-w-xl">{c.description}</p>
          <p className="text-sm font-semibold mb-8">{c.sub_note}</p>
          <div className="flex flex-wrap gap-3 mb-8">
            {(c.badges || []).map((b: string) => (
              <span key={b} className="badge-brand rounded-full px-3 py-1.5 text-xs font-semibold">{b}</span>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <button onClick={() => scrollToId("preorder-form")} className="btn-brand rounded-full px-6 py-3.5 font-semibold">
              {c.primary_cta}
            </button>
            <button onClick={() => scrollToId("designs")} className="btn-ghost-ink rounded-full px-6 py-3.5 font-semibold">
              {c.secondary_cta}
            </button>
          </div>
        </div>
        <div className="relative">
          <div className="aspect-square rounded-3xl overflow-hidden bg-gradient-to-br from-brand/30 via-accent to-brand/10 border border-border shadow-2xl flex items-center justify-center">
            {c.hero_mode === "before_after" && c.before_image_url && c.after_image_url ? (
              <HeroBeforeAfter before={c.before_image_url} after={c.after_image_url} />
            ) : c.hero_mode === "image" && c.image_url ? (
              <img src={c.image_url} alt="Hero" className="w-full h-full object-cover" />
            ) : c.image_url && !c.hero_mode ? (
              <img src={c.image_url} alt="Hero" className="w-full h-full object-cover" />
            ) : (
              <div className="grid grid-cols-12 gap-1 p-6 w-full h-full">
                {Array.from({ length: 144 }).map((_, i) => (
                  <div
                    key={i}
                    className="rounded-sm aspect-square"
                    style={{
                      background: Math.random() > 0.55
                        ? `oklch(0.65 0.22 32 / ${0.4 + Math.random() * 0.6})`
                        : `oklch(${0.2 + Math.random() * 0.7} 0.02 25)`,
                    }}
                  />
                ))}
              </div>
            )}
          </div>
          <div className="absolute -bottom-4 -left-4 bg-card rounded-2xl px-4 py-3 shadow-xl border border-border">
            <div className="text-xs text-muted-foreground">{c.status_label}</div>
            <div className="font-bold text-sm">{statusPrefix} <span className="text-brand">{statusLast}</span></div>
          </div>
        </div>
      </div>
    </section>
  );
}
