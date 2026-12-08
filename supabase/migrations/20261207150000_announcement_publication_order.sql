-- Existing notices have no publication history; keep their original creation date.
alter table public.parish_announcements
  add column if not exists published_at timestamptz;

update public.parish_announcements
set published_at = coalesce(created_at, updated_at, statement_timestamp())
where is_published is true and published_at is null;

create or replace function public.set_announcement_publication_date()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.published_at := null;
  else
    new.published_at := old.published_at;
  end if;

  if new.is_published is true and new.published_at is null then
    new.published_at := statement_timestamp();
  end if;

  return new;
end;
$$;

create or replace trigger set_announcement_publication_date
before insert or update on public.parish_announcements
for each row execute function public.set_announcement_publication_date();

create index if not exists parish_announcements_publication_order_idx
  on public.parish_announcements
    (published_at desc nulls last, created_at desc nulls last, id desc)
  where is_published is true;

create unique index if not exists parish_announcements_slug_unique_idx
  on public.parish_announcements (slug)
  where slug is not null and slug <> '';

-- Keep the admin write policy intact. Public reads must not expose drafts.
create policy "Only published announcements are public"
  on public.parish_announcements as restrictive for select to anon
  using (is_published is true);

create policy "Only admins can read announcement drafts"
  on public.parish_announcements as restrictive for select to authenticated
  using (is_published is true or (select public.is_admin()));

create policy "Visitors can read published announcements"
  on public.parish_announcements for select to anon, authenticated
  using (is_published is true);
