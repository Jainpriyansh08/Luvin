-- 1. Fix Capsules RLS
alter table public.capsules enable row level security;

-- Drop potentially conflicting policies
drop policy if exists "Users can view own capsules" on public.capsules;
drop policy if exists "Members can view shared capsules" on public.capsules;
drop policy if exists "Capsule owners can manage members" on public.capsules; 
-- (Note: 'Capsule owners can manage members' was on capsule_members table in Phase 3 script, but checking just in case)

-- Create a comprehensive SELECT policy
create policy "Users can view accessible capsules"
on public.capsules for select
using (
  auth.uid() = owner_id -- You own it
  OR
  exists ( -- You are a member
    select 1 from public.capsule_members
    where capsule_id = public.capsules.id
    and user_id = auth.uid()
  )
);

-- 2. Ensure Owners can INSERT/UPDATE/DELETE their own capsules (Phase 2 might have missed some or Phase 3 complicated it)
create policy "Owners can insert capsules"
on public.capsules for insert
with check ( auth.uid() = owner_id );

create policy "Owners can update capsules"
on public.capsules for update
using ( auth.uid() = owner_id );

create policy "Owners can delete capsules"
on public.capsules for delete
using ( auth.uid() = owner_id );

-- 3. Fix Capsule Members RLS
alter table public.capsule_members enable row level security;

-- Drop old/conflicting
drop policy if exists "Users can view own memberships" on public.capsule_members;
drop policy if exists "Capsule owners can manage members" on public.capsule_members;

-- Allow viewing if you are the user OR if you are the owner of the capsule
create policy "View Memberships"
on public.capsule_members for select
using (
  user_id = auth.uid() -- It's me
  OR
  exists ( -- I own the capsule this membership belongs to
    select 1 from public.capsules
    where id = public.capsule_members.capsule_id
    and owner_id = auth.uid()
  )
);

-- Allow Owners to Add Members
create policy "Owners Manage Members"
on public.capsule_members for all
using (
  exists (
    select 1 from public.capsules
    where id = public.capsule_members.capsule_id
    and owner_id = auth.uid()
  )
);

-- 4. Backfill: Ensure owners are in capsule_members
insert into public.capsule_members (capsule_id, user_id, role)
select id, owner_id, 'owner'
from public.capsules
on conflict (capsule_id, user_id) do nothing;
