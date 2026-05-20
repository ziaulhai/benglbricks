import { useNavigate } from "@tanstack/react-router";
import { setPrefill } from "@/lib/preorder-store";

export type Design = {
  id: string;
  title: string;
  category: string;
  image_url: string | null;
  size_info: string | null;
  price: number;
  availability: string;
  description: string | null;
};

export function DesignCard({ d, onPreOrder }: { d: Design; onPreOrder?: () => void }) {
  const soldOut = d.availability === "Sold Out";
  const navigate = useNavigate();
  const handlePreOrder = () => {
    setPrefill({ orderType: "Pre-Designed Brick Art", selectedDesign: d.title });
    onPreOrder?.();
    const scrollToForm = (attempt = 0) => {
      const el = document.getElementById("preorder-form");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        // Re-check after images/layout settle
        if (attempt < 3) setTimeout(() => scrollToForm(attempt + 1), 400);
      } else if (attempt < 20) {
        setTimeout(() => scrollToForm(attempt + 1), 100);
      }
    };
    if (window.location.pathname === "/") {
      scrollToForm();
    } else {
      navigate({ to: "/" }).then(() => setTimeout(scrollToForm, 100));
    }
  };
  return (
    <div className="card-soft overflow-hidden flex flex-col group h-full">
      <div className="aspect-square bg-muted overflow-hidden relative">
        {d.image_url ? (
          <img src={d.image_url} alt={d.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground">No image</div>
        )}
        <div className="absolute top-3 left-3">
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
            d.availability === "Available" ? "bg-green-100 text-green-800" :
            d.availability === "Limited Slots" ? "bg-yellow-100 text-yellow-900" :
            "bg-gray-200 text-gray-700"
          }`}>{d.availability}</span>
        </div>
      </div>
      <div className="p-5 flex-1 flex flex-col">
        <div className="text-xs text-brand font-semibold mb-1">{d.category}</div>
        <h3 className="font-bold text-lg mb-1">{d.title}</h3>
        {d.size_info && <div className="text-xs text-muted-foreground mb-2">{d.size_info}</div>}
        {d.description && <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{d.description}</p>}
        <div className="mt-auto flex items-center justify-between gap-3">
          <div className="font-bold text-xl">৳{Number(d.price).toLocaleString()}</div>
          <button
            disabled={soldOut}
            onClick={handlePreOrder}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              soldOut ? "bg-muted text-muted-foreground cursor-not-allowed" : "btn-brand"
            }`}
          >
            {soldOut ? "Sold Out" : "Pre-Order"}
          </button>
        </div>
      </div>
    </div>
  );
}
