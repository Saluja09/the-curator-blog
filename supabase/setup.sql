-- ============ EXTENSIONS ============
create extension if not exists "uuid-ossp";

-- ============ TABLES ============

create table if not exists public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  email text not null,
  full_name text,
  avatar_url text,
  bio text,
  role text not null default 'user' check (role in ('admin', 'user')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique,
  slug text not null unique,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.tags (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.posts (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  slug text not null unique,
  excerpt text,
  content text not null default '',
  featured_image text,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  visibility text not null default 'public' check (visibility in ('public', 'private')),
  reading_time integer,
  view_count integer not null default 0,
  author_id uuid not null references public.profiles(id) on delete cascade,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.post_categories (
  post_id uuid references public.posts(id) on delete cascade,
  category_id uuid references public.categories(id) on delete cascade,
  primary key (post_id, category_id)
);

create table if not exists public.post_tags (
  post_id uuid references public.posts(id) on delete cascade,
  tag_id uuid references public.tags(id) on delete cascade,
  primary key (post_id, tag_id)
);

create table if not exists public.post_views (
  id uuid primary key default uuid_generate_v4(),
  post_id uuid references public.posts(id) on delete cascade,
  viewer_ip text,
  created_at timestamptz not null default now()
);

create table if not exists public.newsletter_subscribers (
  id uuid primary key default uuid_generate_v4(),
  email text not null unique,
  subscribed_at timestamptz not null default now()
);

-- ============ FUNCTIONS ============

create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

-- ============ TRIGGERS ============

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

drop trigger if exists posts_updated_at on public.posts;
create trigger posts_updated_at
  before update on public.posts
  for each row execute procedure public.handle_updated_at();

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.handle_updated_at();

-- ============ RLS ============

alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.categories enable row level security;
alter table public.tags enable row level security;
alter table public.post_categories enable row level security;
alter table public.post_tags enable row level security;
alter table public.post_views enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- Drop existing policies to avoid conflicts
drop policy if exists "Profiles are viewable by everyone" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;
drop policy if exists "Published posts are viewable by everyone" on public.posts;
drop policy if exists "Admins can view all posts" on public.posts;
drop policy if exists "Admins can insert posts" on public.posts;
drop policy if exists "Admins can update posts" on public.posts;
drop policy if exists "Admins can delete posts" on public.posts;
drop policy if exists "Categories are viewable by everyone" on public.categories;
drop policy if exists "Admins can manage categories" on public.categories;
drop policy if exists "Tags are viewable by everyone" on public.tags;
drop policy if exists "Admins can manage tags" on public.tags;
drop policy if exists "Post categories viewable by everyone" on public.post_categories;
drop policy if exists "Admins can manage post categories" on public.post_categories;
drop policy if exists "Post tags viewable by everyone" on public.post_tags;
drop policy if exists "Admins can manage post tags" on public.post_tags;
drop policy if exists "Anyone can record a view" on public.post_views;
drop policy if exists "Admins can view all post views" on public.post_views;
drop policy if exists "Anyone can subscribe to newsletter" on public.newsletter_subscribers;

create policy "Profiles are viewable by everyone" on public.profiles for select using (true);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

create policy "Published posts are viewable by everyone" on public.posts
  for select using (status = 'published' and visibility = 'public');
create policy "Admins can view all posts" on public.posts
  for select using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));
create policy "Admins can insert posts" on public.posts
  for insert with check (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));
create policy "Admins can update posts" on public.posts
  for update using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));
create policy "Admins can delete posts" on public.posts
  for delete using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

create policy "Categories are viewable by everyone" on public.categories for select using (true);
create policy "Admins can manage categories" on public.categories
  for all using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

create policy "Tags are viewable by everyone" on public.tags for select using (true);
create policy "Admins can manage tags" on public.tags
  for all using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

create policy "Post categories viewable by everyone" on public.post_categories for select using (true);
create policy "Admins can manage post categories" on public.post_categories
  for all using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

create policy "Post tags viewable by everyone" on public.post_tags for select using (true);
create policy "Admins can manage post tags" on public.post_tags
  for all using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

create policy "Anyone can record a view" on public.post_views for insert with check (true);
create policy "Admins can view all post views" on public.post_views
  for select using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

create policy "Anyone can subscribe to newsletter" on public.newsletter_subscribers
  for insert with check (true);

-- ============ INDEXES ============
create index if not exists posts_slug_idx on public.posts(slug);
create index if not exists posts_status_idx on public.posts(status);
create index if not exists posts_author_idx on public.posts(author_id);
create index if not exists posts_published_at_idx on public.posts(published_at desc);
create index if not exists categories_slug_idx on public.categories(slug);
create index if not exists tags_slug_idx on public.tags(slug);

-- ============ SEED CATEGORIES ============
insert into public.categories (name, slug, description) values
  ('Design', 'design', 'Visual design, UI/UX, and aesthetics'),
  ('Technology', 'technology', 'Tech trends, tools, and innovation'),
  ('Architecture', 'architecture', 'Built environments and spatial design'),
  ('Visual Arts', 'visual-arts', 'Photography, illustration, and fine arts'),
  ('Culture', 'culture', 'Society, ideas, and contemporary culture')
on conflict (slug) do nothing;

-- ============ CREATE ADMIN PROFILE ============
-- Insert profile for the admin user we created (ID: e971ab6d-26ac-4836-9bbf-91eae347fb09)
insert into public.profiles (id, email, full_name, role)
values (
  'e971ab6d-26ac-4836-9bbf-91eae347fb09',
  'admin@thecurator.com',
  'Editorial Admin',
  'admin'
)
on conflict (id) do update set role = 'admin', full_name = 'Editorial Admin';
