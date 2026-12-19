-- BudgetPK PCs — Supabase PostgreSQL Schema for PayFast Orders
-- Run this once in your Supabase SQL Editor before deploying the Edge Functions.

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  basket_id text unique not null,
  order_type text not null check (order_type in ('custom_pc', 'moza_bundle', 'cart')),
  order_title text not null,
  items jsonb not null default '[]'::jsonb,
  total_pkr integer not null check (total_pkr > 0),
  currency_code text not null default 'PKR',
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  delivery_city text not null check (delivery_city in ('Islamabad', 'Rawalpindi')),
  delivery_address text not null,
  customer_notes text,
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'failed')),
  payfast_transaction_id text,
  payfast_err_code text,
  payfast_env text not null default 'sandbox',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_basket_id on public.orders (basket_id);
create index if not exists idx_orders_created_at on public.orders (created_at desc);

-- Security: Enable Row Level Security and deny all direct anonymous client access.
-- Orders are written and updated exclusively by Supabase Edge Functions using
-- the server-side SUPABASE_SERVICE_ROLE_KEY.
alter table public.orders enable row level security;
