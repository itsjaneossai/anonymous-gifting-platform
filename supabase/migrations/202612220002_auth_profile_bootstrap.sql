-- Create recipient profiles automatically when an Auth account is registered.
-- Public profiles remain unpublished until the user explicitly publishes after signing in.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_username text;
  requested_name text;
begin
  requested_username := coalesce(new.raw_user_meta_data ->> 'username', '');
  requested_name := coalesce(new.raw_user_meta_data ->> 'display_name', '');
  if requested_username !~ '^[A-Za-z0-9_]{3,24}$' then
    raise exception 'Username must be 3-24 letters, numbers or underscores';
  end if;
  if char_length(requested_name) < 2 or char_length(requested_name) > 40 then
    raise exception 'Display name must be 2-40 characters';
  end if;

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

drop trigger if exists on_auth_user_created_little_happiness on auth.users;
create trigger on_auth_user_created_little_happiness
after insert on auth.users
for each row execute procedure public.handle_new_user();

create unique index if not exists profiles_username_case_insensitive_idx
on public.profiles (lower(username));
