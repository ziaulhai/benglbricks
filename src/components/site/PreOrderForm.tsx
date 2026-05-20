import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { subscribePrefill } from "@/lib/preorder-store";
import { toast } from "sonner";
import { Upload, X, ChevronDown, Plus } from "lucide-react";

type DesignOpt = { id: string; title: string; category: string; image_url: string | null; price: number };

const initial = {
  order_type: "Pre-Designed Brick Art",
  custom_image_url: "",
  name: "", phone: "", email: "", address: "", district: "",
  payment_from_number: "", transaction_ref: "", notes: "",
};

export function PreOrderForm() {
  const [form, setForm] = useState(initial);
  const [selected, setSelected] = useState<DesignOpt[]>([]);
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [designs, setDesigns] = useState<DesignOpt[]>([]);
  const [designQuery, setDesignQuery] = useState("");
  const [designOpen, setDesignOpen] = useState(false);
  const designBoxRef = useRef<HTMLDivElement>(null);
  const [advancePct, setAdvancePct] = useState<number>(50);
  const [customPrice, setCustomPrice] = useState<number>(0);

  useEffect(() => {
    supabase.from("designs").select("id,title,category,image_url,price").eq("visible", true).order("display_order").then(({ data }) => {
      if (data) setDesigns(data as DesignOpt[]);
    });
    supabase.from("payment_info").select("advance_percentage,custom_price").order("updated_at", { ascending: false }).limit(1).then(({ data }) => {
      if (data?.[0]) {
        setAdvancePct(Number((data[0] as any).advance_percentage ?? 50));
        setCustomPrice(Number((data[0] as any).custom_price ?? 0));
      }
    });
  }, []);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (designBoxRef.current && !designBoxRef.current.contains(e.target as Node)) setDesignOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const isCustom = form.order_type === "Custom Brick Art";

  const filteredDesigns = useMemo(() => {
    const q = designQuery.toLowerCase().trim();
    const pool = designs.filter((d) => !selected.some((s) => s.id === d.id));
    if (!q) return pool;
    return pool.filter((d) => d.title.toLowerCase().includes(q) || d.category.toLowerCase().includes(q));
  }, [designs, designQuery, selected]);

  const total = useMemo(() => {
    if (isCustom) return Number(customPrice) || 0;
    return selected.reduce((sum, d) => sum + (Number(d.price) || 0), 0);
  }, [isCustom, customPrice, selected]);

  const advanceDue = useMemo(() => Math.round((total * advancePct) / 100), [total, advancePct]);

  useEffect(() => { const unsub = subscribePrefill((p) => {
    setForm((f) => ({
      ...f,
      order_type: p.orderType,
      custom_image_url: p.customImageUrl || "",
    }));
    if (p.customImageUrl) setPreview(p.customImageUrl);
    if (p.orderType === "Pre-Designed Brick Art" && p.selectedDesign) {
      // Wait for designs to load, then add it
      const tryAdd = () => {
        const d = designs.find((x) => x.title === p.selectedDesign);
        if (d) setSelected((prev) => prev.some((x) => x.id === d.id) ? prev : [...prev, d]);
      };
      tryAdd();
      setTimeout(tryAdd, 300);
    } else {
      setSelected([]);
    }
  }); return unsub; }, [designs]);

  function update<K extends keyof typeof form>(k: K, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function handleFile(file: File) {
    if (file.size > 8 * 1024 * 1024) return toast.error("Max 8MB");
    setUploading(true);
    setPreview(URL.createObjectURL(file));
    const path = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.\-_]/g, "_")}`;
    const { error } = await supabase.storage.from("custom-orders").upload(path, file);
    if (error) { toast.error(error.message); setUploading(false); return; }
    const { data } = supabase.storage.from("custom-orders").getPublicUrl(path);
    setForm((f) => ({ ...f, custom_image_url: data.publicUrl }));
    setUploading(false);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!consent) return toast.error("Please confirm the consent checkbox.");
    if (isCustom && !form.custom_image_url) return toast.error("Please upload your custom image.");
    if (!isCustom && selected.length === 0) return toast.error("Please select at least one design.");
    setSubmitting(true);
    const selectedTitle = isCustom
      ? "Custom Brick Art"
      : selected.map((d) => d.title).join(", ");
    const { error } = await supabase.from("pre_orders").insert({
      order_type: form.order_type,
      selected_design: selectedTitle,
      selected_designs: isCustom ? null : selected.map((d) => ({ id: d.id, title: d.title, category: d.category, price: d.price, quantity: 1 })),
      total_amount: total,
      advance_amount_due: advanceDue,
      advance_percentage: advancePct,
      custom_image_url: form.custom_image_url || null,
      name: form.name, phone: form.phone, email: form.email,
      address: form.address, district: form.district,
      payment_from_number: form.payment_from_number,
      transaction_ref: form.transaction_ref,
      notes: form.notes || null,
    });
    setSubmitting(false);
    if (error) return toast.error(error.message);
    setDone(true);
    setForm(initial); setSelected([]); setConsent(false); setPreview(null);
  }

  return (
    <section id="preorder-form" className="py-16 md:py-24 bg-card scroll-mt-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3">Secure Your Set</h2>
          <p className="text-muted-foreground">
            Fill in your details and payment reference. Once your payment is verified, we'll contact you directly to confirm your slot.
          </p>
        </div>

        {done ? (
          <div className="card-soft p-10 text-center">
            <div className="w-16 h-16 rounded-full bg-brand/15 text-brand flex items-center justify-center mx-auto mb-4 text-3xl">✓</div>
            <h3 className="text-2xl font-bold mb-2">You're on the list 🧱</h3>
            <p className="text-muted-foreground mb-6">
              Your pre-order request has been submitted. Once we verify your payment, we'll contact you directly to confirm your slot.
            </p>
            <button onClick={() => setDone(false)} className="btn-ghost-ink rounded-full px-5 py-2.5 font-semibold text-sm">
              Submit another
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="card-soft p-6 sm:p-8 space-y-5">
            <Field label="Order Type *">
              <select required className="input" value={form.order_type} onChange={(e) => { update("order_type", e.target.value); setSelected([]); }}>
                <option>Pre-Designed Brick Art</option>
                <option>Custom Brick Art</option>
              </select>
            </Field>

            <Field label={isCustom ? "Selected Design" : "Selected Designs * (you can pick multiple)"}>
              {isCustom ? (
                <input className="input" value="Custom Brick Art" readOnly />
              ) : (
                <div ref={designBoxRef} className="relative">
                  <div className="relative">
                    <input
                      className="input pr-10"
                      value={designQuery}
                      onChange={(e) => { setDesignQuery(e.target.value); setDesignOpen(true); }}
                      onFocus={() => setDesignOpen(true)}
                      placeholder="Search and add designs…"
                      autoComplete="off"
                    />
                    <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                  </div>
                  {designOpen && (
                    <div className="absolute z-20 mt-1 w-full max-h-72 overflow-auto bg-card border border-border rounded-xl shadow-lg">
                      {filteredDesigns.length === 0 ? (
                        <div className="p-4 text-sm text-muted-foreground text-center">No designs match.</div>
                      ) : filteredDesigns.map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => { setSelected((prev) => [...prev, d]); setDesignQuery(""); setDesignOpen(false); }}
                          className="w-full flex items-center gap-3 p-2 hover:bg-muted/60 text-left"
                        >
                          <div className="w-10 h-10 rounded-md bg-muted overflow-hidden flex-shrink-0">
                            {d.image_url && <img src={d.image_url} className="w-full h-full object-cover" />}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-semibold truncate">{d.title}</div>
                            <div className="text-xs text-muted-foreground truncate">{d.category}</div>
                          </div>
                          <div className="text-sm font-bold text-brand">BDT {Number(d.price).toLocaleString()}</div>
                          <Plus size={16} className="text-muted-foreground" />
                        </button>
                      ))}
                    </div>
                  )}

                  {selected.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {selected.map((d) => (
                        <div key={d.id} className="flex items-center gap-3 p-3 rounded-xl border border-border bg-background">
                          <div className="w-14 h-14 rounded-lg bg-muted overflow-hidden flex-shrink-0">
                            {d.image_url && <img src={d.image_url} className="w-full h-full object-cover" />}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs text-brand font-semibold">{d.category}</div>
                            <div className="font-bold truncate">{d.title}</div>
                          </div>
                          <div className="text-sm font-bold">BDT {Number(d.price).toLocaleString()}</div>
                          <button type="button" onClick={() => setSelected((prev) => prev.filter((x) => x.id !== d.id))} className="p-1.5 rounded-full border border-border hover:border-brand">
                            <X size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </Field>

            {/* Payment Summary */}
            <div className="rounded-2xl border-2 border-brand/30 bg-brand/5 p-5">
              <div className="text-sm font-semibold text-brand mb-3 uppercase tracking-wide">Payment Summary</div>
              {!isCustom && selected.length > 0 && (
                <div className="space-y-1 mb-3 text-sm">
                  {selected.map((d) => (
                    <div key={d.id} className="flex justify-between text-muted-foreground">
                      <span className="truncate pr-2">{d.title}</span>
                      <span>BDT {Number(d.price).toLocaleString()}</span>
                    </div>
                  ))}
                  <div className="border-t border-border my-2" />
                </div>
              )}
              <div className="flex justify-between items-center mb-2">
                <span className="font-semibold">Total Payable</span>
                <span className="text-xl font-bold">BDT {total.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-semibold">Advance Payable ({advancePct}%)</span>
                <span className="text-2xl font-extrabold text-brand">BDT {advanceDue.toLocaleString()}</span>
              </div>
              {!isCustom && selected.length === 0 && (
                <p className="text-xs text-muted-foreground mt-3">Add one or more designs above to see your total.</p>
              )}
              <p className="text-xs text-muted-foreground mt-2">Standard shipping charges will be added at the time of delivery.</p>
            </div>

            {isCustom && (
              <Field label="Custom Image *">
                <div className="card-soft p-4 border-dashed border-2 border-brand/40">
                  {preview ? (
                    <div className="relative">
                      <img src={preview} className="max-h-52 mx-auto rounded-xl" />
                      <button type="button" onClick={() => { setPreview(null); update("custom_image_url", ""); }} className="absolute top-1 right-1 bg-background border rounded-full p-1.5"><X size={14} /></button>
                      {uploading && <p className="text-center mt-2 text-xs text-muted-foreground">Uploading…</p>}
                    </div>
                  ) : (
                    <button type="button" onClick={() => fileRef.current?.click()} className="w-full py-6 flex flex-col items-center gap-2 text-sm text-muted-foreground">
                      <Upload size={22} /> Click to upload (JPG/PNG/WEBP, max 8MB)
                    </button>
                  )}
                  <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
                </div>
              </Field>
            )}

            <div className="grid sm:grid-cols-2 gap-5">
              <Field label="Name *"><input required className="input" value={form.name} onChange={(e) => update("name", e.target.value)} /></Field>
              <Field label="Phone *"><input required className="input" value={form.phone} onChange={(e) => update("phone", e.target.value)} /></Field>
              <Field label="Email *"><input required type="email" className="input" value={form.email} onChange={(e) => update("email", e.target.value)} /></Field>
              <Field label="District / City *"><input required className="input" value={form.district} onChange={(e) => update("district", e.target.value)} /></Field>
            </div>
            <Field label="Address *"><input required className="input" value={form.address} onChange={(e) => update("address", e.target.value)} /></Field>
            <div className="grid sm:grid-cols-2 gap-5">
              <Field label="Number You Sent Advance From *"><input required className="input" value={form.payment_from_number} onChange={(e) => update("payment_from_number", e.target.value)} /></Field>
              <Field label="Transaction Reference Number *"><input required className="input" value={form.transaction_ref} onChange={(e) => update("transaction_ref", e.target.value)} /></Field>
            </div>
            <Field label="Any notes or requests?">
              <textarea rows={3} className="input" value={form.notes} onChange={(e) => update("notes", e.target.value)} />
            </Field>

            <label className="flex items-start gap-3 text-sm">
              <input type="checkbox" className="mt-1" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
              <span>I understand that my slot will be confirmed only after payment verification.</span>
            </label>

            <button disabled={submitting} type="submit" className="btn-brand rounded-full w-full py-4 font-semibold disabled:opacity-50">
              {submitting ? "Submitting…" : "Submit Pre-Order"}
            </button>
          </form>
        )}
      </div>
      <style>{`.input { width:100%; background: var(--background); border: 1px solid var(--border); border-radius: 0.75rem; padding: 0.7rem 0.9rem; font-size: 0.95rem; outline: none; transition: border-color .15s; } .input:focus { border-color: var(--brand); box-shadow: 0 0 0 3px color-mix(in oklab, var(--brand) 20%, transparent); }`}</style>
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-semibold mb-1.5">{label}</label>
      {children}
    </div>
  );
}
