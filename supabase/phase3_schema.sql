-- 1. Create Capsule Members Table (Sharing)
create table if not exists public.capsule_members (
  id uuid default gen_random_uuid() primary key,
  capsule_id uuid references public.capsules(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  role text default 'member', -- 'owner' or 'member'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(capsule_id, user_id)
);

-- 2. Create Nudges Table
create table if not exists public.nudges (
  id uuid default gen_random_uuid() primary key,
  capsule_id uuid references public.capsules(id) on delete cascade not null,
  sender_id uuid references public.profiles(id) on delete cascade not null,
  type text not null, -- 'mood', 'text', 'photo'
  content text, -- Emoji char, text message, or photo URL
  is_read boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Enable RLS
alter table public.capsule_members enable row level security;
alter table public.nudges enable row level security;

-- 4. RLS Policies for Capsule Members
-- Users can view memberships they are part of
create policy "Users can view own memberships"
  on capsule_members for select
  using ( auth.uid() = user_id );

-- Owners can add members (simplified: anyone in the capsule can view members, owner can add)
-- For now, let's allow Capsule Owner to insert into members.
create policy "Capsule owners can manage members"
  on capsule_members for all
  using (
    exists (
      select 1 from public.capsules
      where id = capsule_members.capsule_id
      and owner_id = auth.uid()
    )
  );

-- 5. UPDATE RLS for Capsules to allow Members to View
-- (Drop existing policy if conflicts, or create new broad one)
-- Current policy: "Users can view their own capsules" (owner_id = uid)
-- New additional policy:
create policy "Members can view shared capsules"
  on capsules for select
  using (
    exists (
      select 1 from public.capsule_members
      where capsule_id = capsules.id
      and user_id = auth.uid()
    )
  );

-- 6. RLS for Nudges
-- View nudges if you are a member of the capsule
create policy "Capsule members can view nudges"
  on nudges for select
  using (
    exists (
      select 1 from public.capsule_members
      where capsule_id = nudges.capsule_id
      and user_id = auth.uid()
    )
    OR
    exists (
      select 1 from public.capsules
      where id = nudges.capsule_id
      and owner_id = auth.uid()
    )
  );

-- Send nudges if you are a member or owner
create policy "Capsule members can send nudges"
  on nudges for insert
  with check (
    exists (
      select 1 from public.capsule_members
      where capsule_id = nudges.capsule_id
      and user_id = auth.uid()
    )
    OR
    exists (
      select 1 from public.capsules
      where id = nudges.capsule_id
      and owner_id = auth.uid()
    )
  );

-- 7. Backfill: Add owners to capsule_members table for consistency
insert into public.capsule_members (capsule_id, user_id, role)
select id, owner_id, 'owner'
from public.capsules
on conflict (capsule_id, user_id) do nothing;
