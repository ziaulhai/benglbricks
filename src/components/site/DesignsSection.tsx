import { useEffect, useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { DesignCard, type Design } from "./DesignCard";

export function DesignsSection() {
  const [items, setItems] = useState<Design[]>([]);
  const [loading, setLoading] = useState(true);

  const autoplay = useRef(Autoplay({ delay: 3000, stopOnInteraction: false, stopOnMouseEnter: true }));
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: "start", dragFree: false }, [autoplay.current]);

  useEffect(() => {
    supabase
      .from("designs")
      .select("*")
      .eq("visible", true)
      .order("display_order")
      .then(({ data }) => {
        setItems((data as Design[]) || []);
        setLoading(false);
      });
  }, []);

  return (
    <section id="designs" className="py-16 md:py-24 bg-card scroll-mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="mb-10 text-center">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3">Pre-Designed Brick Art</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Browse our first drop of buildable brick art designs. Pick your favorite, secure your slot, and we'll prepare the kit for you.
          </p>
        </div>

        {loading ? (
          <p className="text-center text-muted-foreground">Loading designs…</p>
        ) : items.length === 0 ? (
          <div className="text-center py-16 card-soft">
            <p className="text-lg font-semibold mb-1">Designs dropping soon 🧱</p>
            <p className="text-muted-foreground text-sm">The team is curating the first set. Check back shortly.</p>
          </div>
        ) : (
          <div className="relative">
            <div className="overflow-hidden" ref={emblaRef}>
              <div className="flex">
                {items.map((d) => (
                  <div key={d.id} className="min-w-0 shrink-0 grow-0 basis-full sm:basis-1/2 lg:basis-1/3 pl-4 first:pl-0">
                    <DesignCard d={d} />
                  </div>
                ))}
              </div>
            </div>
            {items.length > 1 && (
              <>
                <button
                  aria-label="Previous"
                  onClick={() => emblaApi?.scrollPrev()}
                  className="hidden md:flex absolute -left-4 top-1/2 -translate-y-1/2 items-center justify-center w-10 h-10 rounded-full bg-background border border-border shadow-md hover:border-brand"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  aria-label="Next"
                  onClick={() => emblaApi?.scrollNext()}
                  className="hidden md:flex absolute -right-4 top-1/2 -translate-y-1/2 items-center justify-center w-10 h-10 rounded-full bg-background border border-border shadow-md hover:border-brand"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        )}

        <div className="mt-10 flex justify-center">
          <Link to="/designs" className="btn-brand rounded-full px-6 py-3 text-sm font-semibold">
            View All Designs
          </Link>
        </div>
      </div>
    </section>
  );
}
