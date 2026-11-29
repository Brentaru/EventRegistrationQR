-- Index the checked_in_by foreign key (suggested by the Supabase performance advisor).
create index registrations_checked_in_by_idx on public.registrations (checked_in_by);
