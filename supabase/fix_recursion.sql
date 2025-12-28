-- Fix Infinite Recursion by using Security Definer function

-- 1. Create a helper function to get capsule owner WITHOUT triggering RLS
create or replace function public.get_capsule_owner_id(c_id uuid)
returns uuid
language sql
security definer -- Bypass RLS
stable
as $$
  select owner_id from public.capsules where id = c_id;
$$;

-- 2. Drop existing problematic policies on capsule_members
drop policy if exists "View Memberships" on public.capsule_members;
drop policy if exists "Owners Manage Members" on public.capsule_members;
drop policy if exists "Users can view own memberships" on public.capsule_members;
drop policy if exists "Capsule owners can manage members" on public.capsule_members;

-- 3. Re-create policies for capsule_members using the helper function
-- This breaks the loop because get_capsule_owner_id() doesn't check policies on capsules table

create policy "View Memberships"
on public.capsule_members for select
using (
  user_id = auth.uid() -- I am the member
  OR
  get_capsule_owner_id(capsule_id) = auth.uid() -- I am the owner of the capsule
);

create policy "Owners Manage Members"
on public.capsule_members for all
using (
  get_capsule_owner_id(capsule_id) = auth.uid()
);

-- 4. Double check Capsules policy (simple direct check + member check)
-- This "Users can view accessible capsules" policy interacts with capsule_members.
-- Since capsule_members policy now uses `get_capsule_owner_id` (no recursion), this direction is safe.
drop policy if exists "Users can view accessible capsules" on public.capsules;

create policy "Users can view accessible capsules"
on public.capsules for select
using (
  owner_id = auth.uid()
  OR
  exists (
    select 1 from public.capsule_members
    where capsule_id = public.capsules.id
    and user_id = auth.uid()
  )
);
