import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { FileUpload } from "@/components/admin/shared";

export const Route = createFileRoute("/admin/hero")({
  component: HeroAdmin,
});

function HeroAdmin() {
  const [hero, setHero] = useState<any>(null);
  const [drop, setDrop] = useState<any>(null);
  const [whatis, setWhatis] = useState<any>(null);
  const [hiw, setHiw] = useState<any>(null);
  const [steps, setSteps] = useState<any[]>([]);
  const [bs, setBs] = useState<any>(null);
  const [bsItems, setBsItems] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    loadSingleton("hero_content", setHero);
    loadSingleton("limited_drop_content", setDrop);
    loadSingleton("whatis_content", setWhatis);
    loadSingleton("howitworks_content", setHiw);
    loadSingleton("buildsteps_content", setBs);
    loadSteps();
    loadBsItems();
  }, []);

  async function loadSingleton(table: string, setter: (row: any) => void) {
    const { data, error } = await supabase.from(table as any).select("*").limit(1);
    if (error) {
      toast.error(error.message);
      setter({});
      return;
    }
    if (data?.[0]) {
      setter(data[0]);
      return;
    }
    const { data: created, error: createError } = await supabase.from(table as any).insert({}).select("*").single();
    if (createError) {
      toast.error(createError.message);
      setter({});
      return;
    }
    setter(created);
  }

  async function loadBsItems() {
    const { data } = await supabase.from("buildsteps_items").select("*").order("display_order");
    setBsItems(data || []);
  }

  async function loadSteps() {
    const { data } = await supabase.from("howitworks_steps").select("*").order("display_order");
    setSteps(data || []);
  }

  async function saveHero() {
    setBusy(true);
    const { id, updated_at, ...rest } = hero;
    const { error } = await supabase.from("hero_content").update({ ...rest, updated_at: new Date().toISOString() }).eq("id", id);
    setBusy(false);
    if (error) toast.error(error.message); else toast.success("Hero saved");
  }
  async function saveDrop() {
    setBusy(true);
    const { id, updated_at, ...rest } = drop;
    const { error } = await supabase.from("limited_drop_content").update({ ...rest, updated_at: new Date().toISOString() }).eq("id", id);
    setBusy(false);
    if (error) toast.error(error.message); else toast.success("Limited Drop saved");
  }
  async function saveWhatis() {
    setBusy(true);
    const { id, updated_at, ...rest } = whatis;
    const { error } = await supabase.from("whatis_content").update({ ...rest, updated_at: new Date().toISOString() }).eq("id", id);
    setBusy(false);
    if (error) toast.error(error.message); else toast.success("Obsessions section saved");
  }
  async function saveHiw() {
    setBusy(true);
    const { id, updated_at, ...rest } = hiw;
    const { error } = await supabase.from("howitworks_content").update({ ...rest, updated_at: new Date().toISOString() }).eq("id", id);
    setBusy(false);
    if (error) toast.error(error.message); else toast.success("How It Works heading saved");
  }
  async function addStep() {
    const { error } = await supabase.from("howitworks_steps").insert({ title: "New step", description: "", display_order: steps.length + 1, visible: true });
    if (error) toast.error(error.message); else loadSteps();
  }
  async function saveStep(s: any) {
    const { id, created_at, ...rest } = s;
    const { error } = await supabase.from("howitworks_steps").update(rest).eq("id", id);
    if (error) toast.error(error.message); else toast.success("Step saved");
  }
  async function deleteStep(id: string) {
    const { error } = await supabase.from("howitworks_steps").delete().eq("id", id);
    if (error) toast.error(error.message); else loadSteps();
  }
  function updateStep(i: number, patch: any) {
    setSteps(steps.map((s, idx) => idx === i ? { ...s, ...patch } : s));
  }

  function badgesText(arr: any) { return Array.isArray(arr) ? arr.join("\n") : ""; }
  function parseLines(s: string) { return s.split("\n").map(x => x.trim()).filter(Boolean); }

  async function saveBs() {
    setBusy(true);
    const { id, updated_at, ...rest } = bs;
    const { error } = await supabase.from("buildsteps_content").update({ ...rest, updated_at: new Date().toISOString() }).eq("id", id);
    setBusy(false);
    if (error) toast.error(error.message); else toast.success("Build Steps saved");
  }
  async function addBsItem() {
    const { error } = await supabase.from("buildsteps_items").insert({ title: "New step", description: "", display_order: bsItems.length + 1, visible: true });
    if (error) toast.error(error.message); else loadBsItems();
  }
  async function saveBsItem(s: any) {
    const { id, created_at, ...rest } = s;
    const { error } = await supabase.from("buildsteps_items").update(rest).eq("id", id);
    if (error) toast.error(error.message); else toast.success("Step saved");
  }
  async function deleteBsItem(id: string) {
    const { error } = await supabase.from("buildsteps_items").delete().eq("id", id);
    if (error) toast.error(error.message); else loadBsItems();
  }
  function updateBsItem(i: number, patch: any) {
    setBsItems(bsItems.map((s, idx) => idx === i ? { ...s, ...patch } : s));
  }

  if (!hero || !drop || !whatis || !hiw || !bs) return <p>Loading…</p>;

  return (
    <div className="max-w-3xl space-y-10">
      {/* HERO */}
      <section>
        <h1 className="text-2xl font-bold mb-6">Hero Section</h1>
        <div className="card-soft p-6 space-y-3">
          <Field label="Pill text" v={hero.pill_text} on={(v) => setHero({ ...hero, pill_text: v })} />
          <div className="grid grid-cols-3 gap-3">
            <Field label="Title line 1" v={hero.title_line1} on={(v) => setHero({ ...hero, title_line1: v })} />
            <Field label="Highlight word" v={hero.title_highlight} on={(v) => setHero({ ...hero, title_highlight: v })} />
            <Field label="Title line 2" v={hero.title_line2} on={(v) => setHero({ ...hero, title_line2: v })} />
          </div>
          <Field label="Description" v={hero.description} on={(v) => setHero({ ...hero, description: v })} textarea />
          <Field label="Sub-note" v={hero.sub_note} on={(v) => setHero({ ...hero, sub_note: v })} />
          <div>
            <label className="text-sm font-semibold block mb-1">Badges (one per line)</label>
            <textarea className="input" rows={4} value={badgesText(hero.badges)} onChange={(e) => setHero({ ...hero, badges: parseLines(e.target.value) })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Primary CTA label" v={hero.primary_cta} on={(v) => setHero({ ...hero, primary_cta: v })} />
            <Field label="Secondary CTA label" v={hero.secondary_cta} on={(v) => setHero({ ...hero, secondary_cta: v })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Status label" v={hero.status_label} on={(v) => setHero({ ...hero, status_label: v })} />
            <Field label="Status value" v={hero.status_value} on={(v) => setHero({ ...hero, status_value: v })} />
          </div>
          <div>
            <label className="text-sm font-semibold block mb-1">Background color (CSS, blank = default)</label>
            <div className="flex gap-2 items-center">
              <input type="color" value={hero.background_color || "#ffffff"} onChange={(e) => setHero({ ...hero, background_color: e.target.value })} className="h-10 w-14 rounded border" />
              <input className="input flex-1" placeholder="e.g. #fff5f0 or transparent" value={hero.background_color || ""} onChange={(e) => setHero({ ...hero, background_color: e.target.value })} />
              <button type="button" onClick={() => setHero({ ...hero, background_color: null })} className="btn-ghost-ink rounded-full px-3 py-2 text-xs">Clear</button>
            </div>
          </div>
          <div>
            <label className="text-sm font-semibold block mb-1">Hero visual mode</label>
            <select
              className="input"
              value={hero.hero_mode || "default"}
              onChange={(e) => setHero({ ...hero, hero_mode: e.target.value })}
            >
              <option value="default">Default brick mosaic</option>
              <option value="image">Static hero image</option>
              <option value="before_after">Before / After slider</option>
            </select>
          </div>
          {hero.hero_mode === "image" && (
            <div>
              <label className="text-sm font-semibold block mb-1">Hero image (JPG, PNG, GIF)</label>
              <FileUpload bucket="site-images" current={hero.image_url} onUrl={(u) => setHero({ ...hero, image_url: u })} />
              {hero.image_url && (
                <button type="button" onClick={() => setHero({ ...hero, image_url: null })} className="text-xs text-muted-foreground hover:text-brand mt-1">Remove image</button>
              )}
            </div>
          )}
          {hero.hero_mode === "before_after" && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-semibold block mb-1">Before image</label>
                <FileUpload bucket="site-images" current={hero.before_image_url} onUrl={(u) => setHero({ ...hero, before_image_url: u })} />
                {hero.before_image_url && (
                  <button type="button" onClick={() => setHero({ ...hero, before_image_url: null })} className="text-xs text-muted-foreground hover:text-brand mt-1">Remove</button>
                )}
              </div>
              <div>
                <label className="text-sm font-semibold block mb-1">After image</label>
                <FileUpload bucket="site-images" current={hero.after_image_url} onUrl={(u) => setHero({ ...hero, after_image_url: u })} />
                {hero.after_image_url && (
                  <button type="button" onClick={() => setHero({ ...hero, after_image_url: null })} className="text-xs text-muted-foreground hover:text-brand mt-1">Remove</button>
                )}
              </div>
            </div>
          )}
          <button onClick={saveHero} disabled={busy} className="btn-brand rounded-full px-5 py-2.5 font-semibold disabled:opacity-50">Save Hero</button>
        </div>
      </section>

      {/* LIMITED DROP */}
      <section>
        <h2 className="text-2xl font-bold mb-6">Limited Drop Section</h2>
        <div className="card-soft p-6 space-y-3">
          <div className="grid grid-cols-3 gap-3">
            <Field label="Prefix" v={drop.title_prefix} on={(v) => setDrop({ ...drop, title_prefix: v })} />
            <Field label="Highlight" v={drop.title_highlight} on={(v) => setDrop({ ...drop, title_highlight: v })} />
            <Field label="Suffix" v={drop.title_suffix} on={(v) => setDrop({ ...drop, title_suffix: v })} />
          </div>
          <Field label="Description" v={drop.description} on={(v) => setDrop({ ...drop, description: v })} textarea />
          <div>
            <label className="text-sm font-semibold block mb-1">Bullets (one per line)</label>
            <textarea className="input" rows={4} value={badgesText(drop.bullets)} onChange={(e) => setDrop({ ...drop, bullets: parseLines(e.target.value) })} />
          </div>
          <Field label="CTA label" v={drop.cta_label} on={(v) => setDrop({ ...drop, cta_label: v })} />
          <div>
            <label className="text-sm font-semibold block mb-1">Background color (CSS, blank = default dark)</label>
            <div className="flex gap-2 items-center">
              <input type="color" value={drop.background_color || "#0a0a0a"} onChange={(e) => setDrop({ ...drop, background_color: e.target.value })} className="h-10 w-14 rounded border" />
              <input className="input flex-1" placeholder="e.g. #0a0a0a" value={drop.background_color || ""} onChange={(e) => setDrop({ ...drop, background_color: e.target.value })} />
              <button type="button" onClick={() => setDrop({ ...drop, background_color: null })} className="btn-ghost-ink rounded-full px-3 py-2 text-xs">Clear</button>
            </div>
          </div>
          <div>
            <label className="text-sm font-semibold block mb-1">Background image (optional)</label>
            <FileUpload bucket="site-images" current={drop.image_url} onUrl={(u) => setDrop({ ...drop, image_url: u })} />
            {drop.image_url && (
              <button type="button" onClick={() => setDrop({ ...drop, image_url: null })} className="text-xs text-muted-foreground hover:text-brand mt-1">Remove image</button>
            )}
          </div>
          <button onClick={saveDrop} disabled={busy} className="btn-brand rounded-full px-5 py-2.5 font-semibold disabled:opacity-50">Save Limited Drop</button>
        </div>
      </section>

      {/* OBSESSIONS / WHAT IS */}
      <section>
        <h2 className="text-2xl font-bold mb-6">"Obsessions" Section</h2>
        <div className="card-soft p-6 space-y-3">
          <div className="grid grid-cols-3 gap-3">
            <Field label="Title prefix" v={whatis.title_prefix} on={(v) => setWhatis({ ...whatis, title_prefix: v })} />
            <Field label="Highlight" v={whatis.title_highlight} on={(v) => setWhatis({ ...whatis, title_highlight: v })} />
            <Field label="Title suffix" v={whatis.title_suffix} on={(v) => setWhatis({ ...whatis, title_suffix: v })} />
          </div>
          <Field label="Body text" v={whatis.body} on={(v) => setWhatis({ ...whatis, body: v })} textarea />
          <div className="grid grid-cols-3 gap-3">
            <Field label="Footer prefix" v={whatis.footer_prefix} on={(v) => setWhatis({ ...whatis, footer_prefix: v })} />
            <Field label="Footer highlight" v={whatis.footer_highlight} on={(v) => setWhatis({ ...whatis, footer_highlight: v })} />
            <Field label="Footer suffix" v={whatis.footer_suffix} on={(v) => setWhatis({ ...whatis, footer_suffix: v })} />
          </div>
          <div>
            <label className="text-sm font-semibold block mb-1">Background color (blank = default)</label>
            <div className="flex gap-2 items-center">
              <input type="color" value={whatis.background_color || "#ffffff"} onChange={(e) => setWhatis({ ...whatis, background_color: e.target.value })} className="h-10 w-14 rounded border" />
              <input className="input flex-1" value={whatis.background_color || ""} onChange={(e) => setWhatis({ ...whatis, background_color: e.target.value })} />
              <button type="button" onClick={() => setWhatis({ ...whatis, background_color: null })} className="btn-ghost-ink rounded-full px-3 py-2 text-xs">Clear</button>
            </div>
          </div>
          <button onClick={saveWhatis} disabled={busy} className="btn-brand rounded-full px-5 py-2.5 font-semibold disabled:opacity-50">Save Obsessions</button>
        </div>
      </section>

      {/* BUILD STEPS */}
      <section>
        <h2 className="text-2xl font-bold mb-6">Build Steps Section (under Obsessions)</h2>
        <div className="card-soft p-6 space-y-3">
          <Field label="Heading" v={bs.heading} on={(v) => setBs({ ...bs, heading: v })} />
          <div>
            <label className="text-sm font-semibold block mb-1">Background color (blank = default #ff471f)</label>
            <div className="flex gap-2 items-center">
              <input type="color" value={bs.background_color || "#ff471f"} onChange={(e) => setBs({ ...bs, background_color: e.target.value })} className="h-10 w-14 rounded border" />
              <input className="input flex-1" value={bs.background_color || ""} onChange={(e) => setBs({ ...bs, background_color: e.target.value })} />
              <button type="button" onClick={() => setBs({ ...bs, background_color: null })} className="btn-ghost-ink rounded-full px-3 py-2 text-xs">Clear</button>
            </div>
          </div>
          <button onClick={saveBs} disabled={busy} className="btn-brand rounded-full px-5 py-2.5 font-semibold disabled:opacity-50">Save Heading</button>

          <div className="pt-4 border-t border-border space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold">Step cards</h3>
              <button onClick={addBsItem} className="btn-ghost-ink rounded-full px-4 py-1.5 text-sm">+ Add step</button>
            </div>
            {bsItems.map((s, i) => (
              <div key={s.id} className="border border-border rounded-lg p-3 space-y-2">
                <div className="grid grid-cols-[1fr_2fr_80px] gap-2">
                  <input className="input" value={s.title} onChange={(e) => updateBsItem(i, { title: e.target.value })} placeholder="Title" />
                  <input className="input" value={s.description} onChange={(e) => updateBsItem(i, { description: e.target.value })} placeholder="Description" />
                  <input className="input" type="number" value={s.display_order} onChange={(e) => updateBsItem(i, { display_order: parseInt(e.target.value) || 0 })} />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Image</label>
                  <FileUpload bucket="site-images" current={s.image_url} onUrl={(u) => updateBsItem(i, { image_url: u })} />
                </div>
                <div className="flex gap-2 items-center">
                  <label className="text-xs flex items-center gap-1">
                    <input type="checkbox" checked={s.visible} onChange={(e) => updateBsItem(i, { visible: e.target.checked })} /> Visible
                  </label>
                  <button onClick={() => saveBsItem(s)} className="btn-brand rounded-full px-3 py-1 text-xs">Save</button>
                  <button onClick={() => deleteBsItem(s.id)} className="text-xs text-destructive ml-auto">Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section>
        <h2 className="text-2xl font-bold mb-6">How It Works Section</h2>
        <div className="card-soft p-6 space-y-3">
          <Field label="Heading" v={hiw.heading} on={(v) => setHiw({ ...hiw, heading: v })} />
          <div>
            <label className="text-sm font-semibold block mb-1">Background color (blank = default)</label>
            <div className="flex gap-2 items-center">
              <input type="color" value={hiw.background_color || "#ffffff"} onChange={(e) => setHiw({ ...hiw, background_color: e.target.value })} className="h-10 w-14 rounded border" />
              <input className="input flex-1" value={hiw.background_color || ""} onChange={(e) => setHiw({ ...hiw, background_color: e.target.value })} />
              <button type="button" onClick={() => setHiw({ ...hiw, background_color: null })} className="btn-ghost-ink rounded-full px-3 py-2 text-xs">Clear</button>
            </div>
          </div>
          <button onClick={saveHiw} disabled={busy} className="btn-brand rounded-full px-5 py-2.5 font-semibold disabled:opacity-50">Save Heading</button>

          <div className="pt-4 border-t border-border space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold">Steps</h3>
              <button onClick={addStep} className="btn-ghost-ink rounded-full px-4 py-1.5 text-sm">+ Add step</button>
            </div>
            {steps.map((s, i) => (
              <div key={s.id} className="border border-border rounded-lg p-3 space-y-2">
                <div className="grid grid-cols-[1fr_2fr_80px] gap-2">
                  <input className="input" value={s.title} onChange={(e) => updateStep(i, { title: e.target.value })} placeholder="Title" />
                  <input className="input" value={s.description} onChange={(e) => updateStep(i, { description: e.target.value })} placeholder="Description" />
                  <input className="input" type="number" value={s.display_order} onChange={(e) => updateStep(i, { display_order: parseInt(e.target.value) || 0 })} />
                </div>
                <div className="flex gap-2 items-center">
                  <label className="text-xs flex items-center gap-1">
                    <input type="checkbox" checked={s.visible} onChange={(e) => updateStep(i, { visible: e.target.checked })} /> Visible
                  </label>
                  <button onClick={() => saveStep(s)} className="btn-brand rounded-full px-3 py-1 text-xs">Save</button>
                  <button onClick={() => deleteStep(s.id)} className="text-xs text-destructive ml-auto">Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <style>{`.input { width:100%; background: var(--background); border: 1px solid var(--border); border-radius: 0.6rem; padding: 0.5rem 0.75rem; outline: none; }`}</style>
    </div>
  );
}

function Field({ label, v, on, textarea }: { label: string; v: string; on: (v: string) => void; textarea?: boolean }) {
  return (
    <div>
      <label className="text-sm font-semibold block mb-1">{label}</label>
      {textarea
        ? <textarea className="input" rows={3} value={v || ""} onChange={(e) => on(e.target.value)} />
        : <input className="input" value={v || ""} onChange={(e) => on(e.target.value)} />}
    </div>
  );
}
