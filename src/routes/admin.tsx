import { createFileRoute, Outlet, redirect, Link, useLocation } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
});

function AdminLayout() {
  const location = useLocation();
  const isBootstrap = location.pathname.startsWith("/admin/bootstrap");
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      setUser(data.session?.user ?? null);
      if (data.session?.user) {
        const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", data.session.user.id);
        setIsAdmin(roles?.some((r: any) => r.role === "admin") ?? false);
      }
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
      if (!session) setIsAdmin(false);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  if (!ready) return <div className="p-10 text-center text-muted-foreground">Loading…</div>;

  if (!user) {
    return <AuthForm />;
  }
  if (isBootstrap) {
    return <Outlet />;
  }
  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="card-soft p-8 max-w-md text-center">
          <h2 className="text-xl font-bold mb-2">No admin access</h2>
          <p className="text-sm text-muted-foreground mb-4">Your account ({user.email}) doesn't have admin role. Contact the site owner or use the bootstrap link if you're the first user.</p>
          <div className="flex gap-2 justify-center">
            <Link to="/admin/bootstrap" className="btn-brand rounded-full px-4 py-2 text-sm font-semibold">Bootstrap admin</Link>
            <button onClick={() => supabase.auth.signOut()} className="btn-ghost-ink rounded-full px-4 py-2 text-sm font-semibold">Sign out</button>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link to="/" className="font-display font-bold">Bengal<span className="text-brand">Bricks</span> Admin</Link>
            <nav className="flex gap-4 text-sm flex-wrap">
              <Link to="/admin/orders" className="hover:text-brand" activeProps={{ className: "text-brand font-semibold" }}>Orders</Link>
              <Link to="/admin/hero" className="hover:text-brand" activeProps={{ className: "text-brand font-semibold" }}>Hero</Link>
              <Link to="/admin/designs" className="hover:text-brand" activeProps={{ className: "text-brand font-semibold" }}>Designs</Link>
              <Link to="/admin/gallery" className="hover:text-brand" activeProps={{ className: "text-brand font-semibold" }}>Gallery</Link>
              <Link to="/admin/before-after" className="hover:text-brand" activeProps={{ className: "text-brand font-semibold" }}>Before/After</Link>
              <Link to="/admin/payment" className="hover:text-brand" activeProps={{ className: "text-brand font-semibold" }}>Payment</Link>
              <Link to="/admin/faqs" className="hover:text-brand" activeProps={{ className: "text-brand font-semibold" }}>FAQs</Link>
              <Link to="/admin/footer" className="hover:text-brand" activeProps={{ className: "text-brand font-semibold" }}>Footer</Link>
            </nav>
          </div>
          <button onClick={() => supabase.auth.signOut()} className="text-sm text-muted-foreground hover:text-brand">Sign out</button>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}

function AuthForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"in" | "up">("in");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setBusy(true);
    const fn = mode === "in" ? supabase.auth.signInWithPassword({ email, password })
      : supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + "/admin" } });
    const { error } = await fn;
    setBusy(false);
    if (error) setErr(error.message);
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <form onSubmit={submit} className="card-soft p-8 max-w-md w-full">
        <h1 className="text-2xl font-bold mb-1">Admin {mode === "in" ? "Sign in" : "Sign up"}</h1>
        <p className="text-sm text-muted-foreground mb-6">Bengal Bricks control panel</p>
        <div className="space-y-3">
          <input className="input" type="email" placeholder="Email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className="input" type="password" placeholder="Password (min 6)" minLength={6} required value={password} onChange={(e) => setPassword(e.target.value)} />
          {err && <div className="text-sm text-destructive">{err}</div>}
          <button disabled={busy} className="btn-brand rounded-full w-full py-3 font-semibold disabled:opacity-50">
            {busy ? "..." : mode === "in" ? "Sign in" : "Create account"}
          </button>
          <button type="button" onClick={() => setMode(mode === "in" ? "up" : "in")} className="text-sm text-muted-foreground hover:text-brand w-full text-center">
            {mode === "in" ? "Need an account? Sign up" : "Have an account? Sign in"}
          </button>
        </div>
      </form>
      <style>{`.input { width:100%; background: var(--background); border: 1px solid var(--border); border-radius: 0.75rem; padding: 0.7rem 0.9rem; outline: none; } .input:focus { border-color: var(--brand); }`}</style>
    </div>
  );
}
