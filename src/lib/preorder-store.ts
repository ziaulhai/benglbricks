// Tiny global event/state for prefilling the pre-order form
type Prefill = { orderType: "Pre-Designed Brick Art" | "Custom Brick Art"; selectedDesign?: string; customImageUrl?: string };
const listeners = new Set<(p: Prefill) => void>();
let current: Prefill | null = null;

export function setPrefill(p: Prefill) {
  current = p;
  listeners.forEach((l) => l(p));
  const el = document.getElementById("preorder-form");
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}
export function subscribePrefill(cb: (p: Prefill) => void) {
  listeners.add(cb);
  if (current) cb(current);
  return () => { listeners.delete(cb); };
}
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}
