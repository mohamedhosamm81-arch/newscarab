delete from public.links where icon = 'tiktok';
alter table public.links drop constraint if exists links_icon_check;
alter table public.links add constraint links_icon_check check (icon in ('instagram','website'));