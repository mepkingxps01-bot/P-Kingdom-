-- P-Kingdom — XP column for the Pediatric Ophthalmology & Strabismus kingdom
--
-- Run this ONCE in the Supabase SQL editor (Dashboard → SQL Editor → New query).
-- Without it, finishing an MCQ round in the Strabismus kingdom cannot save XP,
-- because the app writes to `strabismus_xp`. The RLS policies from
-- 01_accounts_rls.sql already cover the new column; nothing else changes.

alter table public.pkingdom_xp
  add column if not exists strabismus_xp integer not null default 0;
