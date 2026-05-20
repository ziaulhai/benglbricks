import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

type PI = { method: string; number: string; account_type: string; advance_amount: string; instruction: string | null };

export function PaymentInstruction() {
  const [pi, setPi] = useState<PI | null>(null);
  useEffect(() => {
    supabase.from("payment_info").select("*").order("updated_at", { ascending: false }).limit(1)
      .then(({ data }) => setPi((data?.[0] as PI) || null));
  }, []);
  if (!pi) return null;
  return (
    <section className="py-16 md:py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="card-soft p-8 md:p-10">
          <h2 className="text-2xl sm:text-3xl font-bold mb-3">Booking Advance</h2>
          <p className="text-muted-foreground mb-6">
            To secure your Bengal Bricks pre-order, send 50% advance to the number below. Then submit the form with your transaction reference.
          </p>
          <div className="grid sm:grid-cols-2 gap-4 mb-5">
            <Field label="Payment Method" value={pi.method} />
            <Field label="Number" value={pi.number} mono />
            <Field label="Account Type" value={pi.account_type} />
            <Field label="Advance Amount" value={pi.advance_amount} />
          </div>
          {pi.instruction && <p className="text-sm text-muted-foreground border-t border-border pt-4">{pi.instruction}</p>}
          <p className="text-xs text-muted-foreground mt-4">Your slot is only confirmed after payment verification.</p>
        </div>
      </div>
    </section>
  );
}

function Field({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="bg-muted rounded-xl px-4 py-3">
      <div className="text-xs text-muted-foreground mb-0.5">{label}</div>
      <div className={`font-bold ${mono ? "font-mono text-brand text-lg" : ""}`}>{value}</div>
    </div>
  );
}
