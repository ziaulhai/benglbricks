
ALTER TABLE public.payment_info 
  ADD COLUMN IF NOT EXISTS advance_percentage integer NOT NULL DEFAULT 50,
  ADD COLUMN IF NOT EXISTS custom_price numeric NOT NULL DEFAULT 0;

ALTER TABLE public.pre_orders
  ADD COLUMN IF NOT EXISTS selected_designs jsonb,
  ADD COLUMN IF NOT EXISTS total_amount numeric,
  ADD COLUMN IF NOT EXISTS advance_amount_due numeric;
