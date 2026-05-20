import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { scrollToId } from "@/lib/preorder-store";
import logo from "@/assets/logo.png";

const links = [
  { label: "Designs", id: "designs" },
  { label: "Custom Order", id: "custom" },
  { label: "Gallery", id: "gallery" },
  { label: "How It Works", id: "how" },
  { label: "FAQ", id: "faq" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <header className="sticky top-0 z-40 backdrop-blur-md bg-background/80 border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center" aria-label="Bengal Bricks">
            <img src={logo} alt="Bengal Bricks" className="h-9 w-auto" />
          </Link>
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
            {links.map((l) => (
              <button key={l.id} onClick={() => scrollToId(l.id)} className="hover:text-brand transition-colors">
                {l.label}
              </button>
            ))}
          </nav>
          <button
            onClick={() => scrollToId("preorder-form")}
            className="hidden md:inline-flex btn-brand rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            Secure Your Set
          </button>
          <button className="md:hidden p-2" onClick={() => setOpen(!open)} aria-label="menu">
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {open && (
          <div className="md:hidden border-t border-border bg-background">
            <div className="px-4 py-4 flex flex-col gap-3">
              {links.map((l) => (
                <button
                  key={l.id}
                  onClick={() => { setOpen(false); scrollToId(l.id); }}
                  className="text-left py-2 font-medium"
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>
      {/* Sticky mobile CTA */}
      <button
        onClick={() => scrollToId("preorder-form")}
        className="md:hidden fixed bottom-4 left-4 right-4 z-40 btn-brand rounded-full py-4 font-semibold text-base shadow-2xl"
      >
        Secure Your Set →
      </button>
    </>
  );
}
