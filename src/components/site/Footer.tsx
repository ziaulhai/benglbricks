import { Instagram, Facebook, Mail, Twitter, Youtube, Linkedin, Github, Link as LinkIcon, Music2 } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import logo from "@/assets/logo.png";

const ICON_MAP: Record<string, any> = {
  instagram: Instagram,
  facebook: Facebook,
  mail: Mail,
  twitter: Twitter,
  youtube: Youtube,
  tiktok: Music2,
  linkedin: Linkedin,
  github: Github,
  link: LinkIcon,
};

export function Footer() {
  const [settings, setSettings] = useState<any>({
    tagline: "Build what you're obsessed with.",
    contact_email: "hello@bengalbricks.com",
    contact_location: "Dhaka, Bangladesh",
    copyright_name: "Bengal Bricks",
  });
  const [socials, setSocials] = useState<any[]>([]);

  useEffect(() => {
    supabase.from("footer_settings").select("*").limit(1).then(({ data }) => {
      if (data?.[0]) setSettings(data[0]);
    });
    supabase.from("footer_socials").select("*").eq("visible", true).order("display_order", { ascending: true }).then(({ data }) => {
      setSocials(data || []);
    });
  }, []);

  return (
    <footer className="bg-ink text-background pt-14 pb-24 md:pb-10" style={{ background: "var(--ink)" }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 grid sm:grid-cols-2 md:grid-cols-3 gap-8">
        <div>
          <div className="inline-block bg-white rounded-xl px-3 py-2 mb-3">
            <img src={logo} alt={settings.copyright_name} className="h-10 w-auto" />
          </div>
          <p className="opacity-70 text-sm">{settings.tagline}</p>
        </div>
        <div>
          <div className="font-semibold mb-3">Connect</div>
          <div className="flex gap-3 flex-wrap">
            {socials.map((s) => {
              const Icon = ICON_MAP[s.icon] || LinkIcon;
              return (
                <a
                  key={s.id}
                  href={s.url}
                  target={s.url.startsWith("mailto:") ? undefined : "_blank"}
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-brand hover:border-brand transition"
                >
                  <Icon size={18} />
                </a>
              );
            })}
          </div>
        </div>
        <div className="text-sm opacity-80">
          <div className="font-semibold mb-3 opacity-100">Contact</div>
          <p>{settings.contact_email}</p>
          <p>{settings.contact_location}</p>
        </div>
      </div>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-10 pt-6 border-t border-white/10 text-xs opacity-60 text-center">
        © {new Date().getFullYear()} {settings.copyright_name}. All rights reserved.
      </div>
    </footer>
  );
}
