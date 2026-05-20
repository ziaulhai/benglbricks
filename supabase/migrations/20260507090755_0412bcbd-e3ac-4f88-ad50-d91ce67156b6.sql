
CREATE TABLE public.buildsteps_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  heading text NOT NULL DEFAULT 'Build your mosaic in 4 steps',
  background_color text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.buildsteps_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read buildsteps" ON public.buildsteps_content FOR SELECT USING (true);
CREATE POLICY "admins manage buildsteps" ON public.buildsteps_content FOR ALL TO authenticated
  USING (has_role(auth.uid(),'admin'::app_role)) WITH CHECK (has_role(auth.uid(),'admin'::app_role));
INSERT INTO public.buildsteps_content (heading) VALUES ('Build your mosaic in 4 steps');

CREATE TABLE public.buildsteps_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  image_url text,
  display_order int NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.buildsteps_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read visible buildsteps items" ON public.buildsteps_items FOR SELECT
  USING (visible = true OR has_role(auth.uid(),'admin'::app_role));
CREATE POLICY "admins manage buildsteps items" ON public.buildsteps_items FOR ALL TO authenticated
  USING (has_role(auth.uid(),'admin'::app_role)) WITH CHECK (has_role(auth.uid(),'admin'::app_role));

INSERT INTO public.buildsteps_items (title, description, display_order) VALUES
  ('Choose your design', 'Pick from 100+ designs to build', 1),
  ('Receive your kit', 'Every kit includes bricks, baseplate and instructions', 2),
  ('Build it brick by brick', 'A 1-2 hour, easy to follow build', 3),
  ('Display it your way', 'Show it off in your space', 4);
