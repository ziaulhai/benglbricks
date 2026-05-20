import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/payment")({
  component: () => {
    const [pi, setPi] = useState<any>(null);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
      supabase.from("payment_info").select("*").order("updated_at", { ascending: false }).limit(1)
        .then(({ data }) => setPi(data?.[0] || null));
    }, []);

    async function save() {
      if (!pi) return;
      setBusy(true);
      const { error } = await supabase.from("payment_info").update({
        method: pi.method, number: pi.number, account_type: pi.account_type,
        advance_amount: pi.advance_amount, instruction: pi.instruction,
        advance_percentage: pi.advance_percentage ?? 50,
        custom_price: pi.custom_price ?? 0,
        updated_at: new Date().toISOString(),
      }).eq("id", pi.id);
      setBusy(false);
      if (error) toast.error(error.message); else toast.success("Saved");
    }

    if (!pi) return <p>Loading…</p>;

    return (
      <div className="max-w-xl">
        <h1 className="text-2xl font-bold mb-6">Payment Information</h1>
        <div className="card-soft p-6 space-y-3">
          {[
            ["Method", "method"], ["Number", "number"], ["Account Type", "account_type"], ["Advance Amount (label)", "advance_amount"],
          ].map(([label, k]) => (
            <div key={k}>
              <label className="text-sm font-semibold block mb-1">{label}</label>
              <input className="input" value={pi[k] || ""} onChange={(e) => setPi({ ...pi, [k]: e.target.value })} />
            </div>
          ))}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-semibold block mb-1">Advance Percentage (%)</label>
              <input type="number" min={0} max={100} className="input" value={pi.advance_percentage ?? 50} onChange={(e) => setPi({ ...pi, advance_percentage: Number(e.target.value) })} />
            </div>
            <div>
              <label className="text-sm font-semibold block mb-1">Custom Brick Art Price (BDT)</label>
              <input type="number" min={0} className="input" value={pi.custom_price ?? 0} onChange={(e) => setPi({ ...pi, custom_price: Number(e.target.value) })} />
            </div>
          </div>
          <div>
            <label className="text-sm font-semibold block mb-1">Instruction</label>
            <textarea className="input" rows={3} value={pi.instruction || ""} onChange={(e) => setPi({ ...pi, instruction: e.target.value })} />
          </div>
          <button onClick={save} disabled={busy} className="btn-brand rounded-full px-5 py-2.5 font-semibold disabled:opacity-50">Save changes</button>
        </div>
        <style>{`.input { width:100%; background: var(--background); border: 1px solid var(--border); border-radius: 0.6rem; padding: 0.5rem 0.75rem; outline: none; }`}</style>
      </div>
    );
  },
});
