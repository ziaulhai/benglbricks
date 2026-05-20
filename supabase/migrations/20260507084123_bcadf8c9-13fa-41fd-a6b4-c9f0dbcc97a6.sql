
CREATE TABLE public.whatis_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title_prefix text NOT NULL DEFAULT 'Your Obsessions Deserve Better Than a',
  title_highlight text NOT NULL DEFAULT 'Saved Image.',
  title_suffix text NOT NULL DEFAULT '',
  body text NOT NULL DEFAULT 'Bengal Bricks turns the things you love into physical, buildable brick art. Your favorite album cover. That movie poster you still think about. An anime character. A pop culture moment. A personal photo from your gallery. We convert it into a mosaic-style brick art kit you can build, display, gift, and flex.',
  footer_prefix text NOT NULL DEFAULT 'Because',
  footer_highlight text NOT NULL DEFAULT 'building it yourself',
  footer_suffix text NOT NULL DEFAULT 'hits different.',
  background_color text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.whatis_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read whatis" ON public.whatis_content FOR SELECT USING (true);
CREATE POLICY "admins manage whatis" ON public.whatis_content FOR ALL TO authenticated USING (has_role(auth.uid(),'admin')) WITH CHECK (has_role(auth.uid(),'admin'));
INSERT INTO public.whatis_content DEFAULT VALUES;

CREATE TABLE public.howitworks_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  heading text NOT NULL DEFAULT 'How It Works',
  background_color text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.howitworks_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read hiw" ON public.howitworks_content FOR SELECT USING (true);
CREATE POLICY "admins manage hiw" ON public.howitworks_content FOR ALL TO authenticated USING (has_role(auth.uid(),'admin')) WITH CHECK (has_role(auth.uid(),'admin'));
INSERT INTO public.howitworks_content DEFAULT VALUES;

CREATE TABLE public.howitworks_steps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  display_order int NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.howitworks_steps ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read visible hiw steps" ON public.howitworks_steps FOR SELECT USING (visible = true OR has_role(auth.uid(),'admin'));
CREATE POLICY "admins manage hiw steps" ON public.howitworks_steps FOR ALL TO authenticated USING (has_role(auth.uid(),'admin')) WITH CHECK (has_role(auth.uid(),'admin'));

INSERT INTO public.howitworks_steps (title, description, display_order) VALUES
('Choose Your Art', 'Pick from our pre-designed collection or upload your own image.', 1),
('Send 50% Advance', 'Pay the booking advance to secure your pre-order slot.', 2),
('Submit Your Details', 'Fill up the pre-order form with your payment reference.', 3),
('We Confirm Your Slot', 'Once verified, we''ll contact you directly and confirm your order.', 4),
('Build, Display, Flex', 'Receive your kit, build it piece by piece, and show it off.', 5);
