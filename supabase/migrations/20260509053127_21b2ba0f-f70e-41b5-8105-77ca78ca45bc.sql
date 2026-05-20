
-- Add new columns to pre_orders
ALTER TABLE public.pre_orders
  ADD COLUMN IF NOT EXISTS order_number INTEGER,
  ADD COLUMN IF NOT EXISTS payment_status TEXT NOT NULL DEFAULT 'Pending Verification',
  ADD COLUMN IF NOT EXISTS order_status TEXT NOT NULL DEFAULT 'New Order',
  ADD COLUMN IF NOT EXISTS internal_admin_notes TEXT,
  ADD COLUMN IF NOT EXISTS advance_percentage INTEGER,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

-- Sequence for human-friendly order numbers
CREATE SEQUENCE IF NOT EXISTS public.pre_orders_order_number_seq START 1;

-- Backfill existing rows with sequential order_numbers ordered by created_at
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN SELECT id FROM public.pre_orders WHERE order_number IS NULL ORDER BY created_at ASC LOOP
    UPDATE public.pre_orders SET order_number = nextval('public.pre_orders_order_number_seq') WHERE id = r.id;
  END LOOP;
END $$;

-- Default + unique on order_number going forward
ALTER TABLE public.pre_orders ALTER COLUMN order_number SET DEFAULT nextval('public.pre_orders_order_number_seq');
ALTER SEQUENCE public.pre_orders_order_number_seq OWNED BY public.pre_orders.order_number;
CREATE UNIQUE INDEX IF NOT EXISTS pre_orders_order_number_key ON public.pre_orders(order_number);

-- Migrate any old `status` values into the new fields (best-effort) and keep status column for compatibility
UPDATE public.pre_orders SET payment_status = COALESCE(NULLIF(payment_status,''),'Pending Verification') WHERE payment_status IS NULL;
UPDATE public.pre_orders SET order_status = CASE
  WHEN status = 'Confirmed' THEN 'Confirmed'
  WHEN status = 'Cancelled' THEN 'Cancelled'
  ELSE 'New Order'
END WHERE order_status = 'New Order';

-- Trigger to keep updated_at fresh
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DROP TRIGGER IF EXISTS pre_orders_set_updated_at ON public.pre_orders;
CREATE TRIGGER pre_orders_set_updated_at
BEFORE UPDATE ON public.pre_orders
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
