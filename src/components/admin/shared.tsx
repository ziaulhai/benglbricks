import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export function uploadInput({ bucket, onUrl, current }: { bucket: string; onUrl: (u: string) => void; current?: string }) {
  return (
    <FileUpload bucket={bucket} onUrl={onUrl} current={current} />
  );
}

export function FileUpload({ bucket, onUrl, current }: { bucket: string; onUrl: (u: string) => void; current?: string }) {
  const [busy, setBusy] = useState(false);
  async function handle(f: File) {
    setBusy(true);
    const path = `${Date.now()}-${f.name.replace(/[^a-zA-Z0-9.\-_]/g, "_")}`;
    const { error } = await supabase.storage.from(bucket).upload(path, f);
    if (error) { toast.error(error.message); setBusy(false); return; }
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    onUrl(data.publicUrl);
    setBusy(false);
  }
  return (
    <div className="flex items-center gap-3">
      {current && <img src={current} className="w-16 h-16 object-cover rounded-lg border" />}
      <label className="btn-ghost-ink rounded-full px-4 py-2 text-sm font-semibold cursor-pointer">
        {busy ? "Uploading…" : current ? "Replace" : "Upload"}
        <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handle(e.target.files[0])} />
      </label>
    </div>
  );
}

export function useTable<T extends { id: string }>(table: string, orderBy = "display_order") {
  const [rows, setRows] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  async function refresh() {
    setLoading(true);
    const { data } = await (supabase.from(table as any) as any).select("*").order(orderBy, { ascending: true });
    setRows((data as T[]) || []);
    setLoading(false);
  }
  useEffect(() => { refresh(); }, []);
  return { rows, loading, refresh };
}
