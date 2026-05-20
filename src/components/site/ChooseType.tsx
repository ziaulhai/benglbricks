import { scrollToId } from "@/lib/preorder-store";
import { ArrowRight, Layers, Upload } from "lucide-react";

export function ChooseType() {
  return (
    <section className="py-16 md:py-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold">Choose Your Brick Art Type</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          {[
            {
              icon: Layers,
              title: "Pre-Designed Brick Art",
              desc: "Choose from ready-made Bengal Bricks designs across music, movies, anime, fandom, iconic artworks, and more.",
              cta: "Browse Pre-Designed Arts",
              target: "designs",
            },
            {
              icon: Upload,
              title: "Custom Brick Art",
              desc: "Have a photo, album cover, poster, character, or artwork in mind? Upload it and we'll convert it into brick art for you.",
              cta: "Start Custom Order",
              target: "custom",
            },
          ].map((c) => (
            <div key={c.title} className="card-soft p-8 md:p-10 group hover:-translate-y-1 transition-transform">
              <div className="w-14 h-14 rounded-2xl badge-brand flex items-center justify-center mb-5">
                <c.icon size={26} />
              </div>
              <h3 className="text-2xl font-bold mb-3">{c.title}</h3>
              <p className="text-muted-foreground mb-6">{c.desc}</p>
              <button
                onClick={() => scrollToId(c.target)}
                className="inline-flex items-center gap-2 btn-brand rounded-full px-5 py-3 font-semibold"
              >
                {c.cta} <ArrowRight size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
