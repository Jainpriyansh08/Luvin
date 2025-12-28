-- Create a bucket for storing memory photos
insert into storage.buckets (id, name, public)
values ('memories', 'memories', true);

-- Create a table for User Profiles (extends auth.users)
create table public.profiles (
  id uuid references auth.users not null primary key,
  email text,
  full_name text,
  avatar_url text,
  updated_at timestamp with time zone
);

-- Create a table for Memories
create table public.memories (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) not null,
  title text not null,
  date date not null,
  description text,
  images text[], -- Array of image URLs
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.memories enable row level security;

-- Policies for Profiles
create policy "Public profiles are viewable by everyone."
  on profiles for select
  using ( true );

create policy "Users can insert their own profile."
  on profiles for insert
  with check ( auth.uid() = id );

create policy "Users can update own profile."
  on profiles for update
  using ( auth.uid() = id );

-- Policies for Memories
create policy "Users can view their own memories."
  on memories for select
  using ( auth.uid() = user_id );

create policy "Users can insert their own memories."
  on memories for insert
  with check ( auth.uid() = user_id );

create policy "Users can update their own memories."
  on memories for update
  using ( auth.uid() = user_id );

create policy "Users can delete their own memories."
  on memories for delete
  using ( auth.uid() = user_id );


-- STORAGE POLICIES
-- Ensure the bucket exists (this is idempotent in SQL usually, but good to be safe)
insert into storage.buckets (id, name, public)
values ('memories', 'memories', true)
on conflict (id) do nothing;

create policy "Public Access"
  on storage.objects for select
  using ( bucket_id = 'memories' );

create policy "Authenticated Uploads"
  on storage.objects for insert
  to authenticated
  with check ( bucket_id = 'memories' );

create policy "Authenticated Updates"
  on storage.objects for update
  to authenticated
  using ( bucket_id = 'memories' );

create policy "Authenticated Deletes"
  on storage.objects for delete
  to authenticated
  using ( bucket_id = 'memories' );

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ONE-TIME FIX: Insert profile for existing users if missing
insert into public.profiles (id, email)
select id, email from auth.users
on conflict (id) do nothing;

