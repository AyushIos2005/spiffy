-- Replace broad public SELECT on storage.objects with owner-only listing.
-- Public read of known URLs still works because buckets are public.
drop policy if exists "Anyone can view songs" on storage.objects;
drop policy if exists "Anyone can view covers" on storage.objects;

create policy "Owners can list their song files"
  on storage.objects for select to authenticated
  using (bucket_id = 'songs' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Owners can list their cover files"
  on storage.objects for select to authenticated
  using (bucket_id = 'covers' and (storage.foldername(name))[1] = auth.uid()::text);

-- Revoke EXECUTE on the SECURITY DEFINER trigger function from public/auth roles.
-- The trigger itself runs as the table owner, so revoking does not break signup.
revoke execute on function public.handle_new_user() from public, anon, authenticated;