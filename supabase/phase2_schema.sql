-- 1. Create Capsules Table
create table if not exists public.capsules (
  id uuid default gen_random_uuid() primary key,
  owner_id uuid references public.profiles(id) not null,
  title text not null,
  description text,
  cover_image text,
  type text default 'solo', -- 'solo' or 'shared'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Enable RLS on Capsules
alter table public.capsules enable row level security;

create policy "Users can view their own capsules"
  on capsules for select
  using ( auth.uid() = owner_id );

create policy "Users can create their own capsules"
  on capsules for insert
  with check ( auth.uid() = owner_id );

create policy "Users can update their own capsules"
  on capsules for update
  using ( auth.uid() = owner_id );

create policy "Users can delete their own capsules"
  on capsules for delete
  using ( auth.uid() = owner_id );

-- 3. Add capsule_id to Memories
-- We add it as nullable first to avoid errors with existing data
alter table public.memories 
add column if not exists capsule_id uuid references public.capsules(id);

-- 4. Data Migration: Create default capsules for existing users and link memories
do $$
declare
  user_record record;
  new_capsule_id uuid;
begin
  for user_record in select id from public.profiles
  loop
    -- Check if user already has a capsule (idempotency)
    select id into new_capsule_id from public.capsules where owner_id = user_record.id limit 1;
    
    -- If not, create one
    if new_capsule_id is null then
      insert into public.capsules (owner_id, title, description)
      values (user_record.id, 'My First Capsule', 'Where it all began.')
      returning id into new_capsule_id;
    end if;

    -- Update orphaned memories
    update public.memories
    set capsule_id = new_capsule_id
    where user_id = user_record.id and capsule_id is null;
  end loop;
end;
$$;

-- 5. Enforce Non-Null Constraint (Optional but good practice after migration)
-- alter table public.memories alter column capsule_id set not null; 
-- We'll leave it nullable for now to be safe, but ideally every memory should have a capsule.
