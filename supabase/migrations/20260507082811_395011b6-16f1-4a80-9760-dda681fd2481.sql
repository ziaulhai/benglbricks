
create table public.footer_settings (
  id uuid primary key default gen_random_uuid(),
  tagline text not null default 'Build what you''re obsessed with.',
  contact_email text not null default 'hello@bengalbricks.com',
  contact_location text not null default 'Dhaka, Bangladesh',
  copyright_name text not null default 'Bengal Bricks',
  updated_at timestamptz not null default now()
);

alter table public.footer_settings enable row level security;

create policy "public read footer settings" on public.footer_settings for select using (true);
create policy "admins manage footer settings" on public.footer_settings for all to authenticated
  using (has_role(auth.uid(), 'admin')) with check (has_role(auth.uid(), 'admin'));

insert into public.footer_settings (tagline, contact_email, contact_location, copyright_name)
values (default, default, default, default);

create table public.footer_socials (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  icon text not null default 'link', -- instagram | facebook | mail | twitter | youtube | tiktok | linkedin | link
  url text not null,
  display_order integer not null default 0,
  visible boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.footer_socials enable row level security;

create policy "public read visible socials" on public.footer_socials for select
  using (visible = true or has_role(auth.uid(), 'admin'));
create policy "admins manage socials" on public.footer_socials for all to authenticated
  using (has_role(auth.uid(), 'admin')) with check (has_role(auth.uid(), 'admin'));

insert into public.footer_socials (label, icon, url, display_order) values
  ('Instagram', 'instagram', '#', 1),
  ('Facebook', 'facebook', '#', 2),
  ('Email', 'mail', 'mailto:hello@bengalbricks.com', 3);
