-- Run in Supabase: SQL Editor. Replace geahiddd@gmail.com (every occurrence, use Find and Replace) with your admin email.
create table entries (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('activity','quiz','project','portfolio','case_study')),
  number int,
  title text not null,
  description text not null default '',
  completed_on date,
  links jsonb not null default '[]',   -- ["https://..."]
  files jsonb not null default '[]',   -- [{name,type,path,at}]
  details jsonb not null default '{}', -- tech, problem, objectives, method, findings, conclusion
  published boolean not null default false,
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (category <> 'case_study' or number between 1 and 5)
);
create unique index one_case_study_per_slot on entries (number) where category = 'case_study';
alter table entries enable row level security;
create policy "read published" on entries for select
  using (published or auth.jwt()->>'email' = 'geahiddd@gmail.com');
create policy "admin write" on entries for all
  using (auth.jwt()->>'email' = 'geahiddd@gmail.com') with check (auth.jwt()->>'email' = 'geahiddd@gmail.com');

insert into storage.buckets (id, name, public, file_size_limit)
  values ('academic-files', 'academic-files', true, 26214400) on conflict do nothing;
create policy "files read" on storage.objects for select using (bucket_id = 'academic-files');
create policy "files admin insert" on storage.objects for insert
  with check (bucket_id = 'academic-files' and auth.jwt()->>'email' = 'geahiddd@gmail.com');
create policy "files admin delete" on storage.objects for delete
  using (bucket_id = 'academic-files' and auth.jwt()->>'email' = 'geahiddd@gmail.com');
