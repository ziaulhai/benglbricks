import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { X } from "lucide-react";
import Autoplay from "embla-carousel-autoplay";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

type Item = { id: string; image_url: string; caption: string | null };

export function GallerySection() {
  const [items, setItems] = useState<Item[]>([]);
  const [open, setOpen] = useState<Item | null>(null);

  useEffect(() => {
    supabase.from("gallery_items").select("*").eq("visible", true).order("display_order")
      .then(({ data }) => setItems((data as Item[]) || []));
  }, []);

  return (
    <section id="gallery" className="py-16 md:py-24 bg-card scroll-mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3">Already Built. Already Flexing.</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            From digital image to physical brick art — this is what the obsession looks like when it becomes real.
          </p>
        </div>
        {items.length === 0 ? (
          <p className="text-center text-muted-foreground">Builds coming soon.</p>
        ) : (
          <div className="px-8 sm:px-12">
            <Carousel
              opts={{ align: "start", loop: true }}
              plugins={[Autoplay({ delay: 2500, stopOnInteraction: false, stopOnMouseEnter: true })]}
            >
              <CarouselContent>
                {items.map((it) => (
                  <CarouselItem key={it.id} className="basis-1/2 sm:basis-1/3 lg:basis-1/4">
                    <button
                      onClick={() => setOpen(it)}
                      className="block w-full rounded-2xl overflow-hidden card-soft hover:scale-[1.02] transition-transform"
                    >
                      <img src={it.image_url} alt={it.caption || ""} className="w-full aspect-square object-cover" />
                      {it.caption && <div className="p-3 text-xs text-muted-foreground text-left">{it.caption}</div>}
                    </button>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="-left-4 sm:-left-12" />
              <CarouselNext className="-right-4 sm:-right-12" />
            </Carousel>
          </div>
        )}
      </div>
      {open && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={() => setOpen(null)}>
          <button className="absolute top-4 right-4 text-white p-2"><X /></button>
          <img src={open.image_url} className="max-h-[90vh] max-w-full rounded-xl" />
        </div>
      )}
    </section>
  );
}
