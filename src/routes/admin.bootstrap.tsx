import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

// Bootstrap: only works if no admin yet. Promotes current signed-in user.
export const Route = createFileRoute("/admin/bootstrap")({
  component: () => {
    const [msg, setMsg] = useState("");
    const [busy, setBusy] = useState(false);

    async function bootstrap() {
      setBusy(true); setMsg("");
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) { setMsg("Sign in first."); setBusy(false); return; }
      // Check if any admin exists
      const { count } = await supabase.from("user_roles").select("*", { count: "exact", head: true }).eq("role", "admin");
      if ((count ?? 0) > 0) { setMsg("An admin already exists. Bootstrap is closed."); setBusy(false); return; }
      const { error } = await supabase.from("user_roles").insert({ user_id: u.user.id, role: "admin" });
      setBusy(false);
      if (error) setMsg(error.message);
      else { setMsg("You're admin! Reloading…"); setTimeout(() => location.assign("/admin"), 1000); }
    }

    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="card-soft p-8 max-w-md text-center">
          <h1 className="text-xl font-bold mb-2">Bootstrap First Admin</h1>
          <p className="text-sm text-muted-foreground mb-5">If no admin exists yet, this promotes the currently signed-in account.</p>
          <button onClick={bootstrap} disabled={busy} className="btn-brand rounded-full px-5 py-2.5 font-semibold disabled:opacity-50">
            {busy ? "…" : "Make me admin"}
          </button>
          {msg && <div className="mt-4 text-sm">{msg}</div>}
        </div>
      </div>
    );
  },
});
