alter table public.site_promo_settings
  add column if not exists hidden_items text[] not null default '{}';
