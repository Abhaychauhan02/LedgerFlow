create extension if not exists pgcrypto;

create table if not exists public.investments (
  id uuid primary key default gen_random_uuid(),
  partner text not null,
  amount numeric not null check (amount > 0),
  lot_id uuid not null references public.lots(id) on delete cascade,
  investment_date timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists investments_lot_id_idx on public.investments (lot_id);
create index if not exists investments_investment_date_idx on public.investments (investment_date desc);
