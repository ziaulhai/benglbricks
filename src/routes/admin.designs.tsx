import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useTable, FileUpload } from "@/components/admin/shared";
import { toast } from "sonner";
import { Trash2, Eye, EyeOff, GripVertical, LayoutGrid, List } from "lucide-react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  rectSortingStrategy,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const CATEGORIES = ["Music Album Covers", "Movie Posters", "Anime & Cartoon Characters", "Pop Culture & Fandom", "Iconic Artworks"];
const AVAIL = ["Available", "Limited Slots", "Sold Out"];

type Design = {
  id: string; title: string; category: string; image_url: string | null;
  size_info: string | null; price: number; availability: string;
  description: string | null; display_order: number; visible: boolean;
};

export const Route = createFileRoute("/admin/designs")({
  component: () => {
    const { rows, refresh } = useTable<Design>("designs");
    const [editing, setEditing] = useState<Partial<Design> | null>(null);
    const [view, setView] = useState<"grid" | "list">(() => {
      if (typeof window === "undefined") return "grid";
      return (localStorage.getItem("admin-designs-view") as "grid" | "list") || "grid";
    });
    const [items, setItems] = useState<Design[]>([]);

    useEffect(() => { setItems(rows); }, [rows]);
    useEffect(() => { if (typeof window !== "undefined") localStorage.setItem("admin-designs-view", view); }, [view]);

    const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

    async function save() {
      if (!editing) return;
      const payload = { ...editing };
      delete (payload as any).id;
      const { error } = editing.id
        ? await supabase.from("designs").update(payload).eq("id", editing.id)
        : await supabase.from("designs").insert(payload as any);
      if (error) return toast.error(error.message);
      toast.success("Saved");
      setEditing(null); refresh();
    }
    async function del(id: string) {
      if (!confirm("Delete this design?")) return;
      const { error } = await supabase.from("designs").delete().eq("id", id);
      if (error) return toast.error(error.message);
      refresh();
    }
    async function toggle(d: Design) {
      await supabase.from("designs").update({ visible: !d.visible }).eq("id", d.id);
      refresh();
    }

    async function handleDragEnd(e: DragEndEvent) {
      const { active, over } = e;
      if (!over || active.id === over.id) return;
      const oldIdx = items.findIndex((i) => i.id === active.id);
      const newIdx = items.findIndex((i) => i.id === over.id);
      const newItems = arrayMove(items, oldIdx, newIdx);
      setItems(newItems);
      // Persist new display_order for all
      const updates = newItems.map((it, idx) =>
        supabase.from("designs").update({ display_order: idx }).eq("id", it.id)
      );
      const results = await Promise.all(updates);
      const err = results.find((r) => r.error);
      if (err?.error) { toast.error(err.error.message); refresh(); }
      else toast.success("Order updated");
    }

    return (
      <div>
        <div className="flex justify-between items-center mb-6 gap-3 flex-wrap">
          <h1 className="text-2xl font-bold">Pre-Designed Arts</h1>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-full border border-border p-1">
              <button
                onClick={() => setView("grid")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${view === "grid" ? "bg-foreground text-background" : "text-muted-foreground"}`}
                title="Grid view"
              >
                <LayoutGrid size={14} /> Grid
              </button>
              <button
                onClick={() => setView("list")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${view === "list" ? "bg-foreground text-background" : "text-muted-foreground"}`}
                title="List view"
              >
                <List size={14} /> List
              </button>
            </div>
            <button onClick={() => setEditing({ title: "", category: CATEGORIES[0], price: 0, availability: "Available", display_order: items.length, visible: true })} className="btn-brand rounded-full px-5 py-2 font-semibold text-sm">+ New Design</button>
          </div>
        </div>

        <p className="text-xs text-muted-foreground mb-3">Drag the handle to reorder. Order is saved automatically.</p>

        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={items.map((i) => i.id)} strategy={view === "grid" ? rectSortingStrategy : verticalListSortingStrategy}>
            {view === "grid" ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {items.map((d) => (
                  <SortableGridCard key={d.id} d={d} onEdit={() => setEditing(d)} onToggle={() => toggle(d)} onDelete={() => del(d.id)} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {items.map((d) => (
                  <SortableListRow key={d.id} d={d} onEdit={() => setEditing(d)} onToggle={() => toggle(d)} onDelete={() => del(d.id)} />
                ))}
              </div>
            )}
          </SortableContext>
        </DndContext>

        {editing && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setEditing(null)}>
            <div className="bg-card rounded-2xl p-6 max-w-lg w-full max-h-[90vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
              <h2 className="text-xl font-bold mb-4">{editing.id ? "Edit" : "New"} Design</h2>
              <div className="space-y-3">
                <Field label="Title"><input className="input" value={editing.title || ""} onChange={(e) => setEditing({ ...editing, title: e.target.value })} /></Field>
                <Field label="Category">
                  <select className="input" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                    {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </Field>
                <Field label="Image"><FileUpload bucket="design-images" current={editing.image_url || undefined} onUrl={(u) => setEditing({ ...editing, image_url: u })} /></Field>
                <Field label="Size / Brick Count"><input className="input" value={editing.size_info || ""} onChange={(e) => setEditing({ ...editing, size_info: e.target.value })} /></Field>
                <Field label="Price (৳)"><input type="number" className="input" value={editing.price ?? 0} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} /></Field>
                <Field label="Availability">
                  <select className="input" value={editing.availability} onChange={(e) => setEditing({ ...editing, availability: e.target.value })}>
                    {AVAIL.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </Field>
                <Field label="Description"><textarea className="input" rows={3} value={editing.description || ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></Field>
                <Field label="Display Order"><input type="number" className="input" value={editing.display_order ?? 0} onChange={(e) => setEditing({ ...editing, display_order: Number(e.target.value) })} /></Field>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={editing.visible ?? true} onChange={(e) => setEditing({ ...editing, visible: e.target.checked })} /> Visible</label>
              </div>
              <div className="flex gap-2 mt-5 justify-end">
                <button onClick={() => setEditing(null)} className="btn-ghost-ink rounded-full px-4 py-2 text-sm font-semibold">Cancel</button>
                <button onClick={save} className="btn-brand rounded-full px-4 py-2 text-sm font-semibold">Save</button>
              </div>
            </div>
          </div>
        )}
        <style>{`.input { width:100%; background: var(--background); border: 1px solid var(--border); border-radius: 0.6rem; padding: 0.5rem 0.75rem; outline: none; } .input:focus { border-color: var(--brand); }`}</style>
      </div>
    );
  },
});

function SortableGridCard({ d, onEdit, onToggle, onDelete }: { d: Design; onEdit: () => void; onToggle: () => void; onDelete: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: d.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.6 : 1 };
  return (
    <div ref={setNodeRef} style={style} className="card-soft overflow-hidden relative">
      <button {...attributes} {...listeners} className="absolute top-2 left-2 z-10 bg-background/90 backdrop-blur rounded-full p-1.5 border border-border cursor-grab active:cursor-grabbing" title="Drag to reorder">
        <GripVertical size={14} />
      </button>
      <div className="aspect-square bg-muted">
        {d.image_url && <img src={d.image_url} className="w-full h-full object-cover" />}
      </div>
      <div className="p-4">
        <div className="text-xs text-brand font-semibold">{d.category}</div>
        <div className="font-bold">{d.title}</div>
        <div className="text-sm text-muted-foreground">৳{d.price} · {d.availability}</div>
        <div className="flex gap-2 mt-3">
          <button onClick={onEdit} className="text-xs px-3 py-1.5 rounded-full border border-border hover:border-brand">Edit</button>
          <button onClick={onToggle} className="text-xs px-3 py-1.5 rounded-full border border-border hover:border-brand">{d.visible ? <Eye size={12} /> : <EyeOff size={12} />}</button>
          <button onClick={onDelete} className="text-xs px-3 py-1.5 rounded-full border border-border hover:border-destructive text-destructive"><Trash2 size={12} /></button>
        </div>
      </div>
    </div>
  );
}

function SortableListRow({ d, onEdit, onToggle, onDelete }: { d: Design; onEdit: () => void; onToggle: () => void; onDelete: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: d.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.6 : 1 };
  return (
    <div ref={setNodeRef} style={style} className="card-soft flex items-center gap-3 p-3">
      <button {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground p-1" title="Drag to reorder">
        <GripVertical size={16} />
      </button>
      <div className="w-14 h-14 rounded-lg bg-muted overflow-hidden flex-shrink-0">
        {d.image_url && <img src={d.image_url} className="w-full h-full object-cover" />}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-xs text-brand font-semibold truncate">{d.category}</div>
        <div className="font-bold truncate">{d.title}</div>
        <div className="text-xs text-muted-foreground">৳{d.price} · {d.availability} {d.visible ? "" : "· Hidden"}</div>
      </div>
      <div className="flex gap-2 flex-shrink-0">
        <button onClick={onEdit} className="text-xs px-3 py-1.5 rounded-full border border-border hover:border-brand">Edit</button>
        <button onClick={onToggle} className="text-xs px-3 py-1.5 rounded-full border border-border hover:border-brand">{d.visible ? <Eye size={12} /> : <EyeOff size={12} />}</button>
        <button onClick={onDelete} className="text-xs px-3 py-1.5 rounded-full border border-border hover:border-destructive text-destructive"><Trash2 size={12} /></button>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label className="block text-sm font-semibold mb-1">{label}</label>{children}</div>;
}
