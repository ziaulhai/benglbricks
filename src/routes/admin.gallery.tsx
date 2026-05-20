import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useTable, FileUpload } from "@/components/admin/shared";
import { toast } from "sonner";
import { Trash2, Eye, EyeOff } from "lucide-react";

type G = { id: string; image_url: string; caption: string | null; display_order: number; visible: boolean };

export const Route = createFileRoute("/admin/gallery")({
  component: () => {
    const { rows, refresh } = useTable<G>("gallery_items");
    const [editing, setEditing] = useState<Partial<G> | null>(null);

    async function save() {
      if (!editing?.image_url) return toast.error("Upload image first");
      const payload = { ...editing }; delete (payload as any).id;
      const { error } = editing.id
        ? await supabase.from("gallery_items").update(payload).eq("id", editing.id)
        : await supabase.from("gallery_items").insert(payload as any);
      if (error) return toast.error(error.message);
      setEditing(null); refresh();
    }
    async function del(id: string) {
      if (!confirm("Delete?")) return;
      await supabase.from("gallery_items").delete().eq("id", id);
      refresh();
    }
    async function toggle(g: G) {
      await supabase.from("gallery_items").update({ visible: !g.visible }).eq("id", g.id);
      refresh();
    }

    return (
      <div>
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Gallery</h1>
          <button onClick={() => setEditing({ display_order: rows.length, visible: true })} className="btn-brand rounded-full px-5 py-2 font-semibold text-sm">+ Add Image</button>
        </div>
        <div className="grid sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {rows.map((g) => (
            <div key={g.id} className="card-soft overflow-hidden">
              <img src={g.image_url} className="aspect-square w-full object-cover" />
              <div className="p-3 text-xs text-muted-foreground">{g.caption}</div>
              <div className="flex gap-1 p-2 border-t border-border">
                <button onClick={() => setEditing(g)} className="text-xs px-2 py-1 rounded border border-border flex-1">Edit</button>
                <button onClick={() => toggle(g)} className="text-xs px-2 py-1 rounded border border-border">{g.visible ? <Eye size={12} /> : <EyeOff size={12} />}</button>
                <button onClick={() => del(g.id)} className="text-xs px-2 py-1 rounded border border-border text-destructive"><Trash2 size={12} /></button>
              </div>
            </div>
          ))}
        </div>

        {editing && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setEditing(null)}>
            <div className="bg-card rounded-2xl p-6 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
              <h2 className="text-xl font-bold mb-4">{editing.id ? "Edit" : "New"} Gallery Item</h2>
              <div className="space-y-3">
                <FileUpload bucket="gallery-images" current={editing.image_url} onUrl={(u) => setEditing({ ...editing, image_url: u })} />
                <input className="input" placeholder="Caption" value={editing.caption || ""} onChange={(e) => setEditing({ ...editing, caption: e.target.value })} />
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
