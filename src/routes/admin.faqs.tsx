import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useTable } from "@/components/admin/shared";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

type F = { id: string; question: string; answer: string; display_order: number; visible: boolean };

export const Route = createFileRoute("/admin/faqs")({
  component: () => {
    const { rows, refresh } = useTable<F>("faqs");
    const [editing, setEditing] = useState<Partial<F> | null>(null);

    async function save() {
      if (!editing?.question || !editing?.answer) return toast.error("Q/A required");
      const payload = { ...editing }; delete (payload as any).id;
      const { error } = editing.id
        ? await supabase.from("faqs").update(payload).eq("id", editing.id)
        : await supabase.from("faqs").insert(payload as any);
      if (error) return toast.error(error.message);
      setEditing(null); refresh();
    }
    async function del(id: string) { if (confirm("Delete?")) { await supabase.from("faqs").delete().eq("id", id); refresh(); }}

    return (
      <div>
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">FAQs</h1>
          <button onClick={() => setEditing({ display_order: rows.length, visible: true })} className="btn-brand rounded-full px-5 py-2 font-semibold text-sm">+ New</button>
        </div>
        <div className="space-y-3">
          {rows.map((f) => (
            <div key={f.id} className="card-soft p-4">
              <div className="flex justify-between gap-3">
                <div className="flex-1">
                  <div className="font-semibold">{f.question}</div>
                  <div className="text-sm text-muted-foreground mt-1">{f.answer}</div>
                </div>
                <div className="flex flex-col gap-1">
                  <button onClick={() => setEditing(f)} className="text-xs px-3 py-1 rounded-full border border-border">Edit</button>
                  <button onClick={() => del(f.id)} className="text-xs px-3 py-1 rounded-full border border-border text-destructive"><Trash2 size={12} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
        {editing && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setEditing(null)}>
            <div className="bg-card rounded-2xl p-6 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
              <h2 className="text-xl font-bold mb-4">{editing.id ? "Edit" : "New"} FAQ</h2>
              <div className="space-y-3">
                <input className="input" placeholder="Question" value={editing.question || ""} onChange={(e) => setEditing({ ...editing, question: e.target.value })} />
                <textarea className="input" rows={4} placeholder="Answer" value={editing.answer || ""} onChange={(e) => setEditing({ ...editing, answer: e.target.value })} />
                <input type="number" className="input" placeholder="Order" value={editing.display_order ?? 0} onChange={(e) => setEditing({ ...editing, display_order: Number(e.target.value) })} />
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={editing.visible ?? true} onChange={(e) => setEditing({ ...editing, visible: e.target.checked })} /> Visible</label>
              </div>
              <div className="flex gap-2 mt-5 justify-end">
                <button onClick={() => setEditing(null)} className="btn-ghost-ink rounded-full px-4 py-2 text-sm font-semibold">Cancel</button>
                <button onClick={save} className="btn-brand rounded-full px-4 py-2 text-sm font-semibold">Save</button>
              </div>
            </div>
          </div>
        )}
        <style>{`.input { width:100%; background: var(--background); border: 1px solid var(--border); border-radius: 0.6rem; padding: 0.5rem 0.75rem; outline: none; }`}</style>
      </div>
    );
  },
});
