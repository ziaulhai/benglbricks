import { useRef, useState } from "react";
import { Upload, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { setPrefill } from "@/lib/preorder-store";
import { toast } from "sonner";

export function CustomSection() {
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Please upload a JPG, PNG, or WEBP image.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      toast.error("Max file size is 8MB.");
      return;
    }
    setPreview(URL.createObjectURL(file));
    setUploading(true);
    const path = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.\-_]/g, "_")}`;
    const { error } = await supabase.storage.from("custom-orders").upload(path, file);
    if (error) {
      toast.error("Upload failed: " + error.message);
      setUploading(false);
      return;
    }
    const { data } = supabase.storage.from("custom-orders").getPublicUrl(path);
    setUploadedUrl(data.publicUrl);
    setUploading(false);
    toast.success("Image uploaded!");
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    const f = e.dataTransfer.files?.[0];
    if (f) handleFile(f);
  }

  function onContinue() {
    if (!uploadedUrl) {
      toast.error("Please upload an image first.");
      return;
    }
    setPrefill({ orderType: "Custom Brick Art", selectedDesign: "Custom Brick Art", customImageUrl: uploadedUrl });
  }

  return (
    <section id="custom" className="py-16 md:py-24 scroll-mt-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3">Want Something Personal?</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Upload your own image and we'll turn it into a buildable brick art kit. Personal photos, album covers, posters, characters — anything you're obsessed with.
          </p>
        </div>

        <div
          onDrop={onDrop}
          onDragOver={(e) => e.preventDefault()}
          className="card-soft p-8 border-dashed border-2 border-brand/40"
        >
          {preview ? (
            <div className="relative">
              <img src={preview} alt="preview" className="max-h-80 mx-auto rounded-2xl" />
              <button
                onClick={() => { setPreview(null); setUploadedUrl(null); }}
                className="absolute top-2 right-2 bg-background border border-border rounded-full p-2 hover:text-brand"
              >
                <X size={16} />
              </button>
              {uploading && <p className="text-center mt-3 text-sm text-muted-foreground">Uploading…</p>}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-2xl badge-brand flex items-center justify-center mx-auto mb-4">
                <Upload size={28} />
              </div>
              <p className="font-semibold mb-1">Drop your image here</p>
              <p className="text-sm text-muted-foreground mb-4">JPG, PNG, or WEBP · up to 8MB · Recommended: clear square or portrait</p>
              <button onClick={() => inputRef.current?.click()} className="btn-ghost-ink rounded-full px-5 py-2.5 font-semibold text-sm">
                Choose File
              </button>
              <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              />
            </div>
          )}
        </div>
        <p className="text-xs text-muted-foreground mt-3 text-center">
          After you submit, we'll review your image and contact you before final confirmation.
        </p>
        <div className="text-center mt-6">
          <button onClick={onContinue} disabled={!uploadedUrl || uploading} className="btn-brand rounded-full px-6 py-3.5 font-semibold disabled:opacity-50">
            Upload Image & Continue
          </button>
        </div>
      </div>
    </section>
  );
}
