import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const PAYMENT_STATUSES = [
  "Pending Verification",
  "Payment Verified",
  "Invalid Transaction",
  "Partially Paid",
  "Payment Not Found",
  "Refunded",
];

const ORDER_STATUSES = [
  "New Order",
  "Customer Contacted",
  "Confirmed",
  "Design Pending",
  "Awaiting Customer Approval",
  "Approved",
  "In Production",
  "Ready for Delivery",
  "Delivered",
  "Cancelled",
];

type DesignItem = { id?: string; title?: string; category?: string; price?: number; quantity?: number };

type Order = {
  id: string;
  order_number: number | null;
  order_type: string;
  selected_design: string | null;
  selected_designs: DesignItem[] | null;
  custom_image_url: string | null;
  name: string;
  phone: string;
  email: string;
  address: string;
  district: string;
  payment_from_number: string;
  transaction_ref: string;
  notes: string | null;
  internal_admin_notes: string | null;
  total_amount: number | null;
  advance_amount_due: number | null;
  advance_percentage: number | null;
  payment_status: string;
  order_status: string;
  status: string;
  created_at: string;
  updated_at: string | null;
};

function formatOrderId(n: number | null) {
  if (n == null) return "—";
  return `BB-${String(n).padStart(4, "0")}`;
}

function bdt(n: number | null | undefined) {
  if (n == null) return "—";
  return `BDT ${Number(n).toLocaleString()}`;
}

function formatDesignsList(designs: DesignItem[] | null | undefined, fallback?: string | null) {
  if (Array.isArray(designs) && designs.length) {
    return designs
      .map((d) => {
        const parts = [d.title || "Untitled", d.category, d.price != null ? `BDT ${Number(d.price).toLocaleString()}` : null];
        const base = parts.filter(Boolean).join(" | ");
        return d.quantity && d.quantity > 1 ? `${base} x${d.quantity}` : base;
      })
      .join("; ");
  }
  return fallback || "—";
}

export const Route = createFileRoute("/admin/orders")({
  component: OrdersAdmin,
});

function OrdersAdmin() {
  const [rows, setRows] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("All");
  const [pStatus, setPStatus] = useState("All");
  const [oStatus, setOStatus] = useState("All");
  const [district, setDistrict] = useState("All");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [open, setOpen] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  async function refresh() {
    setLoading(true);
    const { data, error } = await supabase
      .from("pre_orders")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    setRows(((data as any) || []) as Order[]);
    setLoading(false);
  }
  useEffect(() => {
    refresh();
  }, []);

  const districts = useMemo(() => {
    const s = new Set<string>();
    rows.forEach((r) => r.district && s.add(r.district));
    return Array.from(s).sort();
  }, [rows]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (type !== "All" && r.order_type !== type) return false;
      if (pStatus !== "All" && r.payment_status !== pStatus) return false;
      if (oStatus !== "All" && r.order_status !== oStatus) return false;
      if (district !== "All" && r.district !== district) return false;
      if (from && new Date(r.created_at) < new Date(from)) return false;
      if (to && new Date(r.created_at) > new Date(to + "T23:59:59")) return false;
      if (q) {
        const haystack = [
          formatOrderId(r.order_number),
          r.name,
          r.phone,
          r.email,
          r.transaction_ref,
          r.selected_design,
          r.district,
          formatDesignsList(r.selected_designs),
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [rows, search, type, pStatus, oStatus, district, from, to]);

  const summary = useMemo(() => {
    const totalSales = rows.reduce((a, r) => a + Number(r.total_amount || 0), 0);
    const advanceDue = rows.reduce((a, r) => a + Number(r.advance_amount_due || 0), 0);
    const advanceCollected = rows
      .filter((r) => r.payment_status === "Payment Verified" || r.payment_status === "Partially Paid")
      .reduce((a, r) => a + Number(r.advance_amount_due || 0), 0);
    return {
      total: rows.length,
      newOrders: rows.filter((r) => r.order_status === "New Order").length,
      paymentPending: rows.filter((r) => r.payment_status === "Pending Verification").length,
      paymentVerified: rows.filter((r) => r.payment_status === "Payment Verified").length,
      custom: rows.filter((r) => r.order_type === "Custom Brick Art").length,
      preDesigned: rows.filter((r) => r.order_type === "Pre-Designed Brick Art").length,
      totalSales,
      advanceDue,
      advanceCollected,
    };
  }, [rows]);

  async function updateField(id: string, patch: Partial<Order>): Promise<void> {
    const { error } = await supabase.from("pre_orders").update(patch as any).eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    setOpen((cur) => (cur && cur.id === id ? { ...cur, ...patch } : cur));
  }

  function exportCSV() {
    const headers = [
      "order_id",
      "created_at",
      "order_type",
      "selected_design",
      "selected_designs_details",
      "custom_image_url",
      "name",
      "phone",
      "email",
      "district",
      "address",
      "total_amount",
      "advance_amount_due",
      "advance_percentage",
      "payment_from_number",
      "transaction_ref",
      "payment_status",
      "order_status",
      "notes",
      "internal_admin_notes",
      "updated_at",
    ];
    const escape = (v: any) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rowsCsv = filtered.map((r) =>
      [
        formatOrderId(r.order_number),
        r.created_at,
        r.order_type,
        r.selected_design || "",
        formatDesignsList(r.selected_designs, ""),
        r.custom_image_url || "",
        r.name,
        r.phone,
        r.email,
        r.district,
        r.address,
        r.total_amount ?? "",
        r.advance_amount_due ?? "",
        r.advance_percentage ?? "",
        r.payment_from_number,
        r.transaction_ref,
        r.payment_status,
        r.order_status,
        r.notes || "",
        r.internal_admin_notes || "",
        r.updated_at || "",
      ]
        .map(escape)
        .join(",")
    );
    const csv = [headers.join(","), ...rowsCsv].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pre-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6 flex-wrap gap-3">
        <h1 className="text-2xl font-bold">Pre-Orders ({filtered.length})</h1>
        <div className="flex gap-2">
          <button onClick={refresh} className="btn-ghost-ink rounded-full px-4 py-2 font-semibold text-sm">Refresh</button>
          <button onClick={exportCSV} className="btn-brand rounded-full px-5 py-2 font-semibold text-sm">Export CSV</button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mb-6">
        <SummaryCard label="Total Orders" value={summary.total} />
        <SummaryCard label="New Orders" value={summary.newOrders} />
        <SummaryCard label="Payment Pending" value={summary.paymentPending} />
        <SummaryCard label="Payment Verified" value={summary.paymentVerified} />
        <SummaryCard label="Custom Orders" value={summary.custom} />
        <SummaryCard label="Pre-Designed Orders" value={summary.preDesigned} />
        <SummaryCard label="Total Sales Value" value={bdt(summary.totalSales)} />
        <SummaryCard label="Advance Collected / Due" value={`${bdt(summary.advanceCollected)} / ${bdt(summary.advanceDue)}`} />
      </div>

      {/* Filters */}
      <div className="card-soft p-4 mb-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        <input
          placeholder="Search ID, name, phone, email, ref, design, district…"
          className="input md:col-span-2 lg:col-span-2"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="input" value={type} onChange={(e) => setType(e.target.value)}>
          <option>All</option>
          <option>Pre-Designed Brick Art</option>
          <option>Custom Brick Art</option>
        </select>
        <select className="input" value={district} onChange={(e) => setDistrict(e.target.value)}>
          <option value="All">All districts</option>
          {districts.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
        <select className="input" value={pStatus} onChange={(e) => setPStatus(e.target.value)}>
          <option value="All">All payment statuses</option>
          {PAYMENT_STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select className="input" value={oStatus} onChange={(e) => setOStatus(e.target.value)}>
          <option value="All">All order statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <div className="flex gap-2 items-center">
          <label className="text-xs text-muted-foreground">From</label>
          <input type="date" className="input" value={from} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div className="flex gap-2 items-center">
          <label className="text-xs text-muted-foreground">To</label>
          <input type="date" className="input" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
      </div>

      <div className="card-soft overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left">
            <tr>
              <th className="p-3">Order ID</th>
              <th className="p-3">Date</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Phone</th>
              <th className="p-3">Type</th>
              <th className="p-3">Design / Image</th>
              <th className="p-3 text-right">Total</th>
              <th className="p-3 text-right">Advance</th>
              <th className="p-3">Payment</th>
              <th className="p-3">Order</th>
              <th className="p-3">District</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={12} className="p-8 text-center text-muted-foreground">Loading…</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={12} className="p-8 text-center text-muted-foreground">No orders found.</td></tr>
            ) : (
              filtered.map((r) => (
                <tr key={r.id} className="border-t border-border align-top">
                  <td className="p-3 font-mono text-xs whitespace-nowrap">{formatOrderId(r.order_number)}</td>
                  <td className="p-3 whitespace-nowrap">{new Date(r.created_at).toLocaleDateString()}</td>
                  <td className="p-3 font-medium">{r.name}</td>
                  <td className="p-3 whitespace-nowrap">{r.phone}</td>
                  <td className="p-3 whitespace-nowrap">{r.order_type}</td>
                  <td className="p-3 max-w-[220px]">
                    {r.order_type === "Custom Brick Art" ? (
                      r.custom_image_url ? (
                        <a href={r.custom_image_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2">
                          <img src={r.custom_image_url} className="w-10 h-10 rounded object-cover border" />
                          <span className="text-xs text-brand font-semibold">View image ↗</span>
                        </a>
                      ) : (
                        <span className="text-xs text-muted-foreground">No image</span>
                      )
                    ) : (
                      <div className="text-xs leading-relaxed line-clamp-2">{formatDesignsList(r.selected_designs, r.selected_design)}</div>
                    )}
                  </td>
                  <td className="p-3 text-right whitespace-nowrap font-semibold">{bdt(r.total_amount)}</td>
                  <td className="p-3 text-right whitespace-nowrap">{bdt(r.advance_amount_due)}</td>
                  <td className="p-3">
                    <select
                      value={r.payment_status}
                      onChange={(e) => updateField(r.id, { payment_status: e.target.value })}
                      className={`text-xs rounded-full px-2 py-1 border ${paymentBadgeClass(r.payment_status)}`}
                    >
                      {PAYMENT_STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="p-3">
                    <select
                      value={r.order_status}
                      onChange={(e) => updateField(r.id, { order_status: e.target.value })}
                      className={`text-xs rounded-full px-2 py-1 border ${orderBadgeClass(r.order_status)}`}
                    >
                      {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="p-3 whitespace-nowrap">{r.district}</td>
                  <td className="p-3"><button onClick={() => setOpen(r)} className="text-brand text-xs font-semibold">View</button></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {open && <OrderDetailModal order={open} onClose={() => setOpen(null)} onUpdate={updateField} />}

      <style>{`.input { background: var(--background); border: 1px solid var(--border); border-radius: 0.6rem; padding: 0.5rem 0.75rem; outline: none; font-size: 0.9rem; }`}</style>
    </div>
  );
}

function SummaryCard({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="card-soft p-4">
      <div className="text-xs text-muted-foreground uppercase tracking-wide">{label}</div>
      <div className="text-xl font-bold mt-1">{value}</div>
    </div>
  );
}

function paymentBadgeClass(s: string) {
  switch (s) {
    case "Payment Verified": return "bg-green-100 border-green-300 text-green-800";
    case "Pending Verification": return "bg-yellow-100 border-yellow-300 text-yellow-800";
    case "Invalid Transaction":
    case "Payment Not Found": return "bg-red-100 border-red-300 text-red-800";
    case "Partially Paid": return "bg-orange-100 border-orange-300 text-orange-800";
    case "Refunded": return "bg-gray-100 border-gray-300 text-gray-700";
    default: return "bg-muted";
  }
}

function orderBadgeClass(s: string) {
  switch (s) {
    case "New Order": return "bg-blue-100 border-blue-300 text-blue-800";
    case "Delivered": return "bg-green-100 border-green-300 text-green-800";
    case "Cancelled": return "bg-gray-100 border-gray-300 text-gray-700";
    case "In Production":
    case "Ready for Delivery": return "bg-purple-100 border-purple-300 text-purple-800";
    default: return "bg-muted border-border";
  }
}

function OrderDetailModal({
  order,
  onClose,
  onUpdate,
}: {
  order: Order;
  onClose: () => void;
  onUpdate: (id: string, patch: Partial<Order>) => Promise<void> | void;
}) {
  const [adminNotes, setAdminNotes] = useState(order.internal_admin_notes || "");
  const [savingNotes, setSavingNotes] = useState(false);
  useEffect(() => setAdminNotes(order.internal_admin_notes || ""), [order.id]);

  async function saveNotes() {
    setSavingNotes(true);
    await onUpdate(order.id, { internal_admin_notes: adminNotes });
    setSavingNotes(false);
    toast.success("Internal notes saved");
  }

  const isCustom = order.order_type === "Custom Brick Art";

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-card rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 bg-card border-b border-border p-5 flex justify-between items-start">
          <div>
            <div className="text-xs text-muted-foreground font-mono">{formatOrderId(order.order_number)}</div>
            <h2 className="text-xl font-bold">{order.name}</h2>
            <div className="text-xs text-muted-foreground">{new Date(order.created_at).toLocaleString()}</div>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-2xl leading-none">×</button>
        </div>

        <div className="p-5 space-y-5">
          {/* Order Details */}
          <Section title="Order Details">
            <Row label="Order ID" value={formatOrderId(order.order_number)} />
            <Row label="Created" value={new Date(order.created_at).toLocaleString()} />
            <Row label="Order Type" value={order.order_type} />
            {isCustom ? (
              <Row label="Selected" value="Custom Brick Art" />
            ) : (
              <div>
                <div className="text-xs text-muted-foreground mb-1">Selected Designs</div>
                {Array.isArray(order.selected_designs) && order.selected_designs.length ? (
                  <ul className="space-y-1">
                    {order.selected_designs.map((d, i) => (
                      <li key={i} className="flex justify-between text-sm border-b border-border/60 py-1">
                        <span>
                          <span className="font-semibold">{d.title || "Untitled"}</span>
                          {d.category && <span className="text-muted-foreground"> · {d.category}</span>}
                          {d.quantity && d.quantity > 1 && <span className="text-muted-foreground"> · x{d.quantity}</span>}
                        </span>
                        <span className="font-semibold">{d.price != null ? bdt(Number(d.price)) : "—"}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="text-sm">{order.selected_design || "—"}</div>
                )}
              </div>
            )}
          </Section>

          {/* Custom Image */}
          {isCustom && (
            <Section title="Custom Image">
              {order.custom_image_url ? (
                <div className="space-y-2">
                  <img src={order.custom_image_url} className="rounded-xl w-full max-h-80 object-contain border border-border bg-muted" />
                  <a href={order.custom_image_url} target="_blank" rel="noreferrer" className="text-brand font-semibold text-sm">Open / Download ↗</a>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No image uploaded.</p>
              )}
            </Section>
          )}

          {/* Customer */}
          <Section title="Customer Details">
            <Row label="Name" value={order.name} />
            <Row label="Phone" value={order.phone} />
            <Row label="Email" value={order.email} />
            <Row label="District / City" value={order.district} />
            <Row label="Address" value={order.address} />
          </Section>

          {/* Payment */}
          <Section title="Payment Details">
            <Row label="Total Payable" value={bdt(order.total_amount)} />
            <Row label="Advance Payable" value={bdt(order.advance_amount_due)} />
            <Row label="Advance %" value={order.advance_percentage != null ? `${order.advance_percentage}%` : "—"} />
            <Row label="Sent From" value={order.payment_from_number} />
            <Row label="Transaction Ref" value={order.transaction_ref} />
            {order.notes && <Row label="Customer Notes" value={order.notes} />}
          </Section>

          {/* Admin */}
          <Section title="Admin Management">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold block mb-1">Payment Status</label>
                <select
                  value={order.payment_status}
                  onChange={(e) => onUpdate(order.id, { payment_status: e.target.value })}
                  className="input w-full"
                >
                  {PAYMENT_STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Order Status</label>
                <select
                  value={order.order_status}
                  onChange={(e) => onUpdate(order.id, { order_status: e.target.value })}
                  className="input w-full"
                >
                  {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="mt-3">
              <label className="text-xs font-semibold block mb-1">Internal Admin Notes (private)</label>
              <textarea
                rows={4}
                className="input w-full"
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Notes only visible to the admin team…"
              />
              <button onClick={saveNotes} disabled={savingNotes} className="btn-brand rounded-full px-4 py-2 text-sm font-semibold mt-2 disabled:opacity-50">
                {savingNotes ? "Saving…" : "Save Notes"}
              </button>
            </div>
          </Section>
        </div>
      </div>
      <style>{`.input { background: var(--background); border: 1px solid var(--border); border-radius: 0.6rem; padding: 0.5rem 0.75rem; outline: none; font-size: 0.9rem; }`}</style>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border border-border rounded-xl p-4">
      <h3 className="text-xs uppercase tracking-wide text-muted-foreground font-bold mb-3">{title}</h3>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: any }) {
  return (
    <div className="grid grid-cols-3 gap-2 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="col-span-2 font-medium break-words">{value || "—"}</dd>
    </div>
  );
}
