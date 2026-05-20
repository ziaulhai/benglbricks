import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/")({
  component: () => (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Welcome, admin 🧱</h1>
      <p className="text-muted-foreground">Manage everything Bengal Bricks from the navigation above.</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
        {[
          ["Orders", "/admin/orders"],
          ["Hero", "/admin/hero"],
          ["Designs", "/admin/designs"],
          ["Gallery", "/admin/gallery"],
          ["Before/After", "/admin/before-after"],
          ["Payment Info", "/admin/payment"],
          ["FAQs", "/admin/faqs"],
          ["Footer", "/admin/footer"],
        ].map(([t, p]) => (
          <Link key={p} to={p} className="card-soft p-5 hover:border-brand transition-colors">
            <div className="font-bold text-lg">{t}</div>
            <div className="text-sm text-muted-foreground mt-1">Manage {t.toLowerCase()}</div>
          </Link>
        ))}
      </div>
    </div>
  ),
});
