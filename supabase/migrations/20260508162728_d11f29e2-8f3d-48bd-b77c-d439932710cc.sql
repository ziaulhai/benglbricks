ALTER TABLE public.hero_content
  ADD COLUMN IF NOT EXISTS hero_mode TEXT NOT NULL DEFAULT 'default',
  ADD COLUMN IF NOT EXISTS before_image_url TEXT,
  ADD COLUMN IF NOT EXISTS after_image_url TEXT;