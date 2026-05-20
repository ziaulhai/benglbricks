import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { DesignCard, type Design } from "@/components/site/DesignCard";
import { Toaster } from "@/components/ui/sonner";

const CATEGORIES = ["All", "Music Album Covers", "Movie Posters", "Anime & Cartoon Characters", "Pop Culture & Fandom", "Iconic Artworks"];

export const Route = createFileRoute("/designs")({
  head: () => ({
    meta: [
      { title: "All Pre-Designed Brick Art — Bengal Bricks" },
      { name: "description", content: "Browse our full collection of pre-designed buildable brick art kits — album covers, movie posters, characters and more." },
      { property: "og:title", content: "All Pre-Designed Brick Art — Bengal Bricks" },
      { property: "og:description", content: "Explore every pre-designed brick mosaic kit from Bengal Bricks." },
    ],
  }),
  component: DesignsPage,
});

function DesignsPage() {
  const [items, setItems] = useState<Design[]>([]);
  const [active, setActive] = useState("All");
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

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

  const filtered = items
    .filter((i) => active === "All" || i.category === active)
    .filter((i) => !query.trim() || i.title.toLowerCase().includes(query.toLowerCase()) || i.category.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="min-h-screen">
      <Header />
      <main className="py-16 md:py-24 bg-card">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-brand mb-6">
            <ArrowLeft className="w-4 h-4" /> Back to home
          </Link>
          <div className="mb-10 text-center">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3">All Pre-Designed Brick Art</h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              The full lineup. Filter by category or search by name to find your favorite.
            </p>
          </div>

          <div className="flex flex-col gap-4 mb-10">
            <div className="flex flex-wrap gap-2 justify-center">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  onClick={() => setActive(c)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold border transition-colors ${
                    active === c ? "bg-brand text-brand-foreground border-brand" : "border-border hover:border-brand hover:text-brand"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <div className="max-w-md mx-auto w-full">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search designs…"
                className="w-full px-4 py-2 rounded-full border border-border bg-background text-sm focus:outline-none focus:border-brand"
              />
            </div>
          </div>

          {loading ? (
            <p className="text-center text-muted-foreground">Loading designs…</p>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 card-soft">
              <p className="text-lg font-semibold mb-1">No designs match.</p>
              <p className="text-muted-foreground text-sm">Try a different category or search.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((d) => (
                <DesignCard key={d.id} d={d} />
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
      <Toaster richColors position="top-center" />
    </div>
  );
}
