-- Allow Google OAuth accounts to receive a valid private profile row.
-- OAuth providers do not collect the page username/display name fields used by email signup.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_username text;
  requested_name text;
  base_username text;
  suffix text;
begin
  requested_username := coalesce(new.raw_user_meta_data ->> 'username', '');
  requested_name := coalesce(
    new.raw_user_meta_data ->> 'display_name',
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'name',
    ''
  );

  if requested_username !~ '^[A-Za-z0-9_]{3,24}$' then
    base_username := lower(regexp_replace(split_part(coalesce(new.email, 'member'), '@', 1), '[^A-Za-z0-9_]', '', 'g'));
    if char_length(base_username) < 3 then
      base_username := 'member';
    end if;
    suffix := substr(replace(new.id::text, '-', ''), 1, 7);
    requested_username := left(base_username, 16) || '_' || suffix;
  end if;

  if char_length(requested_name) < 2 then
    requested_name := coalesce(nullif(split_part(coalesce(new.email, ''), '@', 1), ''), 'New member');
  end if;
  requested_name := left(requested_name, 40);

  insert into public.profiles (id, username, display_name, page_message, theme, is_published)
  values (
    new.id,
    requested_username,
    requested_name,
    left(coalesce(new.raw_user_meta_data ->> 'page_message', ''), 180),
    coalesce(new.raw_user_meta_data ->> 'theme', 'sunday-brunch'),
    false
  );

  insert into public.private_profiles (user_id, contact_email)
  values (new.id, new.email);

  return new;
end;
$$;
