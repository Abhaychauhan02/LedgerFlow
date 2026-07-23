create table if not exists public.business_settings (
  id text primary key,
  business_name text not null default 'LedgerFlow',
  partner_names jsonb not null default '["Abhay Chauhan", "Payal Tiwari", "Utkarsh Bhardwaj"]'::jsonb,
  currency text not null default 'INR',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.business_settings (id, business_name, partner_names, currency)
values (
  'ledgerflow',
  'LedgerFlow',
  '["Abhay Chauhan", "Payal Tiwari", "Utkarsh Bhardwaj"]'::jsonb,
  'INR'
)
on conflict (id) do nothing;
