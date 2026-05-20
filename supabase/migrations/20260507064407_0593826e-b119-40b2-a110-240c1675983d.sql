
-- Roles
CREATE TYPE public.app_role AS ENUM ('admin','user');

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;

CREATE POLICY "users see own roles" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "admins manage roles" ON public.user_roles FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- Designs
CREATE TABLE public.designs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  image_url TEXT,
  size_info TEXT,
  price NUMERIC(10,2) NOT NULL DEFAULT 0,
  availability TEXT NOT NULL DEFAULT 'Available',
  description TEXT,
  display_order INT NOT NULL DEFAULT 0,
  visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.designs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read visible designs" ON public.designs FOR SELECT USING (visible = true OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "admins manage designs" ON public.designs FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- Gallery
CREATE TABLE public.gallery_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  image_url TEXT NOT NULL,
  caption TEXT,
  display_order INT NOT NULL DEFAULT 0,
  visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read visible gallery" ON public.gallery_items FOR SELECT USING (visible = true OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "admins manage gallery" ON public.gallery_items FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- Before/After
CREATE TABLE public.before_after_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  original_url TEXT NOT NULL,
  brick_url TEXT NOT NULL,
  caption TEXT,
  display_order INT NOT NULL DEFAULT 0,
  visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.before_after_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read visible ba" ON public.before_after_items FOR SELECT USING (visible = true OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "admins manage ba" ON public.before_after_items FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- Payment info (single row but allow multiple, app uses latest)
CREATE TABLE public.payment_info (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  method TEXT NOT NULL DEFAULT 'bKash',
  number TEXT NOT NULL DEFAULT '01XXXXXXXXX',
  account_type TEXT NOT NULL DEFAULT 'Personal',
  advance_amount TEXT NOT NULL DEFAULT '50% of total price',
  instruction TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.payment_info ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read payment info" ON public.payment_info FOR SELECT USING (true);
CREATE POLICY "admins manage payment info" ON public.payment_info FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

INSERT INTO public.payment_info (method, number, account_type, advance_amount, instruction)
VALUES ('bKash','01XXXXXXXXX','Personal','50% of total price','Send Money to the number above and submit the transaction reference in the form.');

-- FAQs
CREATE TABLE public.faqs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  display_order INT NOT NULL DEFAULT 0,
  visible BOOLEAN NOT NULL DEFAULT true
);
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read visible faqs" ON public.faqs FOR SELECT USING (visible = true OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "admins manage faqs" ON public.faqs FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- Pre-orders
CREATE TABLE public.pre_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_type TEXT NOT NULL,
  selected_design TEXT,
  custom_image_url TEXT,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  address TEXT NOT NULL,
  district TEXT NOT NULL,
  payment_from_number TEXT NOT NULL,
  transaction_ref TEXT NOT NULL,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'Pending Verification',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.pre_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anyone can submit preorders" ON public.pre_orders FOR INSERT WITH CHECK (true);
CREATE POLICY "admins read preorders" ON public.pre_orders FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "admins update preorders" ON public.pre_orders FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "admins delete preorders" ON public.pre_orders FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));

-- Storage buckets
INSERT INTO storage.buckets (id, name, public) VALUES
 ('design-images','design-images',true),
 ('gallery-images','gallery-images',true),
 ('before-after-images','before-after-images',true),
 ('custom-orders','custom-orders',true);

-- Storage policies: public read everywhere; admin write to admin buckets; anyone upload to custom-orders
CREATE POLICY "public read design imgs" ON storage.objects FOR SELECT USING (bucket_id IN ('design-images','gallery-images','before-after-images','custom-orders'));
CREATE POLICY "admins write design imgs" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id IN ('design-images','gallery-images','before-after-images') AND public.has_role(auth.uid(),'admin'));
CREATE POLICY "admins update design imgs" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id IN ('design-images','gallery-images','before-after-images') AND public.has_role(auth.uid(),'admin'));
CREATE POLICY "admins delete design imgs" ON storage.objects FOR DELETE TO authenticated USING (bucket_id IN ('design-images','gallery-images','before-after-images') AND public.has_role(auth.uid(),'admin'));
CREATE POLICY "anyone uploads custom orders" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'custom-orders');

-- Seed FAQs
INSERT INTO public.faqs (question, answer, display_order) VALUES
('Is this a ready product or pre-order?','This is a pre-order. We are opening limited slots for our first drop.',1),
('How much advance do I need to pay?','You need to pay 50% advance to secure your slot.',2),
('Can I upload my own photo?','Yes. You can upload your own photo, poster, album cover, character, artwork, or any image you want us to convert into brick art.',3),
('Will I see the brick art preview before final delivery?','For custom orders, we will review your image and contact you before final confirmation.',4),
('How many sets are available?','Only 50 sets are available in the first drop.',5),
('What happens after I submit the form?','We will verify your payment and contact you directly to confirm your slot.',6),
('Can I order from outside Dhaka?','Yes. Please submit your district/city and full address in the pre-order form.',7),
('Is the 50% advance refundable?','The 50% advance is non-refundable once production has started. Please reach out to us if you have any concerns.',8);
