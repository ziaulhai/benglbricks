
create table public.hero_content (
  id uuid primary key default gen_random_uuid(),
  pill_text text not null default 'First-ever drop · Limited to 50',
  title_line1 text not null default 'Build What You''re',
  title_highlight text not null default 'Obsessed',
  title_line2 text not null default 'With.',
  description text not null default 'Turn your favorite memories, fandoms, album covers, movie posters, characters, and personal photos into buildable mosaic brick art kits.',
  sub_note text not null default 'This is our first-ever pre-order drop. Only 50 sets available.',
  badges jsonb not null default '["1st Drop Ever","Only 50 Sets","50% Booking Advance","Custom & Pre-Designed"]'::jsonb,
  primary_cta text not null default 'Secure Your Set',
  secondary_cta text not null default 'Explore Designs',
  status_label text not null default 'Drop status',
  status_value text not null default 'Pre-orders OPEN',
  background_color text,
  image_url text,
  updated_at timestamptz not null default now()
);
alter table public.hero_content enable row level security;
create policy "public read hero" on public.hero_content for select using (true);
create policy "admins manage hero" on public.hero_content for all to authenticated
  using (has_role(auth.uid(),'admin')) with check (has_role(auth.uid(),'admin'));
insert into public.hero_content default values;

create table public.limited_drop_content (
  id uuid primary key default gen_random_uuid(),
  title_prefix text not null default 'Only',
  title_highlight text not null default '50 Sets',
  title_suffix text not null default 'in Our First Drop.',
  description text not null default 'This is not a full launch. This is our first-ever limited pre-order drop. We''re opening only 50 slots to validate demand, prepare carefully, and give every order proper attention.',
  bullets jsonb not null default '["50% booking advance required","Remaining 50% before delivery","Limited to 50 sets only","Orders confirmed after payment verification"]'::jsonb,
  cta_label text not null default 'Secure Your Set',
  background_color text,
  image_url text,
  updated_at timestamptz not null default now()
);
alter table public.limited_drop_content enable row level security;
create policy "public read limited drop" on public.limited_drop_content for select using (true);
create policy "admins manage limited drop" on public.limited_drop_content for all to authenticated
  using (has_role(auth.uid(),'admin')) with check (has_role(auth.uid(),'admin'));
insert into public.limited_drop_content default values;

insert into storage.buckets (id, name, public) values ('site-images','site-images', true)
on conflict (id) do nothing;

create policy "public read site-images" on storage.objects for select using (bucket_id = 'site-images');
create policy "admins write site-images" on storage.objects for insert to authenticated
  with check (bucket_id = 'site-images' and has_role(auth.uid(),'admin'));
create policy "admins update site-images" on storage.objects for update to authenticated
  using (bucket_id = 'site-images' and has_role(auth.uid(),'admin'));
create policy "admins delete site-images" on storage.objects for delete to authenticated
  using (bucket_id = 'site-images' and has_role(auth.uid(),'admin'));
