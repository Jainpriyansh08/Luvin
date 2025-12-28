
-- 1. Reset Storage Policies for 'memories' bucket
drop policy if exists "Public Access" on storage.objects;
drop policy if exists "Authenticated Uploads" on storage.objects;
drop policy if exists "Authenticated users can upload memory images" on storage.objects; 

-- 2. Re-create permissive policies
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

-- 3. Ensure bucket is public
update storage.buckets
set public = true
where id = 'memories';
