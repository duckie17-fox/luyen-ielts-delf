-- Tiến độ thẻ từ vựng. Nội dung thẻ nằm trong content/vocab/; ở đây chỉ có thẻ đã học ít nhất một lần.
create table public.vocab_cards (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  card_id text not null check (char_length(card_id) between 4 and 40),
  box smallint not null check (box between 0 and 5),
  due_on date not null,
  reviewed_at timestamptz not null default now(),
  created_at timestamptz not null default now(), -- lần đầu học, để tính số thẻ mới mỗi ngày
  primary key (user_id, card_id)
);
create index vocab_cards_due_idx on public.vocab_cards (user_id, due_on);

alter table public.vocab_cards enable row level security;

create policy vocab_cards_select on public.vocab_cards for select to authenticated
  using ((select auth.uid()) = user_id);
create policy vocab_cards_insert on public.vocab_cards for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy vocab_cards_update on public.vocab_cards for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke all on public.vocab_cards from anon, authenticated;
grant select, insert, update on public.vocab_cards to authenticated;
