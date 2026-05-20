import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Trash2, Plus } from "lucide-react";

const ICONS = ["instagram", "facebook", "mail", "twitter", "youtube", "tiktok", "linkedin", "github", "link"];

export const Route = createFileRoute("/admin/footer")({
  component: FooterAdmin,
});

function FooterAdmin() {
  const [settings, setSettings] = useState<any>(null);
  const [socials, setSocials] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);

  async function load() {
    const [{ data: s }, { data: soc }] = await Promise.all([
      supabase.from("footer_settings").select("*").limit(1),
      supabase.from("footer_socials").select("*").order("display_order", { ascending: true }),
    ]);
    setSettings(s?.[0] || null);
    setSocials(soc || []);
  }
  useEffect(() => { load(); }, []);

  async function saveSettings() {
    if (!settings) return;
    setBusy(true);
    const { error } = await supabase.from("footer_settings").update({
      tagline: settings.tagline,
      contact_email: settings.contact_email,
      contact_location: settings.contact_location,
      copyright_name: settings.copyright_name,
      updated_at: new Date().toISOString(),
    }).eq("id", settings.id);
    setBusy(false);
    if (error) toast.error(error.message); else toast.success("Saved");
  }

  async function addSocial() {
    const { data, error } = await supabase.from("footer_socials").insert({
      label: "New Link", icon: "link", url: "https://", display_order: socials.length + 1, visible: true,
    }).select().single();
    if (error) return toast.error(error.message);
    setSocials([...socials, data]);
  }

  async function updateSocial(id: string, patch: any) {
    setSocials(socials.map(s => s.id === id ? { ...s, ...patch } : s));
  }

  async function saveSocial(s: any) {
    const { error } = await supabase.from("footer_socials").update({
      label: s.label, icon: s.icon, url: s.url, display_order: s.display_order, visible: s.visible,
    }).eq("id", s.id);
    if (error) toast.error(error.message); else toast.success("Saved");
  }

  async function deleteSocial(id: string) {
    if (!confirm("Delete this social link?")) return;
    const { error } = await supabase.from("footer_socials").delete().eq("id", id);
    if (error) return toast.error(error.message);
    setSocials(socials.filter(s => s.id !== id));
  }

  if (!settings) return <p>Loading…</p>;

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold mb-6">Footer Settings</h1>
        <div className="card-soft p-6 space-y-3">
          {[
            ["Tagline", "tagline"],
            ["Contact Email", "contact_email"],
            ["Contact Location", "contact_location"],
            ["Copyright Name", "copyright_name"],
          ].map(([label, k]) => (
            <div key={k}>
              <label className="text-sm font-semibold block mb-1">{label}</label>
              <input className="input" value={settings[k] || ""} onChange={(e) => setSettings({ ...settings, [k]: e.target.value })} />
            </div>
          ))}
          <button onClick={saveSettings} disabled={busy} className="btn-brand rounded-full px-5 py-2.5 font-semibold disabled:opacity-50">
            Save changes
          </button>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Social Links</h2>
          <button onClick={addSocial} className="btn-brand rounded-full px-4 py-2 text-sm font-semibold inline-flex items-center gap-1">
            <Plus size={16} /> Add link
          </button>
        </div>
        <div className="space-y-3">
          {socials.map((s) => (
            <div key={s.id} className="card-soft p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              <div className="md:col-span-3">
                <label className="text-xs font-semibold block mb-1">Label</label>
                <input className="input" value={s.label} onChange={(e) => updateSocial(s.id, { label: e.target.value })} />
              </div>
              <div className="md:col-span-2">
                <label className="text-xs font-semibold block mb-1">Icon</label>
                <select className="input" value={s.icon} onChange={(e) => updateSocial(s.id, { icon: e.target.value })}>
                  {ICONS.map(i => <option key={i} value={i}>{i}</option>)}
                </select>
              </div>
              <div className="md:col-span-4">
                <label className="text-xs font-semibold block mb-1">URL</label>
                <input className="input" value={s.url} onChange={(e) => updateSocial(s.id, { url: e.target.value })} />
              </div>
              <div className="md:col-span-1">
                <label className="text-xs font-semibold block mb-1">Order</label>
                <input type="number" className="input" value={s.display_order} onChange={(e) => updateSocial(s.id, { display_order: parseInt(e.target.value) || 0 })} />
              </div>
              <div className="md:col-span-1 flex items-center gap-2 pb-2">
                <label className="text-xs font-semibold flex items-center gap-1">
                  <input type="checkbox" checked={s.visible} onChange={(e) => updateSocial(s.id, { visible: e.target.checked })} />
                  Show
                </label>
              </div>
              <div className="md:col-span-1 flex gap-2">
                <button onClick={() => saveSocial(s)} className="btn-brand rounded-full px-3 py-2 text-xs font-semibold">Save</button>
                <button onClick={() => deleteSocial(s.id)} className="btn-ghost-ink rounded-full p-2" aria-label="delete"><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
          {socials.length === 0 && <p className="text-sm text-muted-foreground">No social links yet.</p>}
        </div>
      </div>
      <style>{`.input { width:100%; background: var(--background); border: 1px solid var(--border); border-radius: 0.6rem; padding: 0.5rem 0.75rem; outline: none; }`}</style>
    </div>
  );
}
