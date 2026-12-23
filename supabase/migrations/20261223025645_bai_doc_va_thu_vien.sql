-- Lượt làm bài Reading (sau này cả Listening); đánh dấu đã học và ghi chú cho bài học và nguồn trong Thư viện.

-- Chỉ giữ câu trả lời; điểm tính lại từ đáp án trong content/ mỗi lần xem,
-- nên sửa một đáp án sai thì các lượt cũ cũng đúng theo.
create table public.quiz_attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  test_id text not null check (char_length(test_id) between 1 and 40),
  part smallint check (part between 1 and 4), -- null là làm cả đề
  answers jsonb not null check (jsonb_typeof(answers) = 'object' and pg_column_size(answers) < 20000),
  minutes integer not null default 0 check (minutes between 0 and 720),
  created_at timestamptz not null default now()
);
create index quiz_attempts_user_idx on public.quiz_attempts (user_id, id desc);

create table public.marks (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  item_id text not null check (char_length(item_id) between 1 and 40),
  done boolean not null default false,
  note text not null default '' check (char_length(note) <= 500),
  updated_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

alter table public.quiz_attempts enable row level security;
alter table public.marks enable row level security;

create policy quiz_attempts_select on public.quiz_attempts for select to authenticated
  using ((select auth.uid()) = user_id);
create policy quiz_attempts_insert on public.quiz_attempts for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy quiz_attempts_delete on public.quiz_attempts for delete to authenticated
  using ((select auth.uid()) = user_id);

create policy marks_select on public.marks for select to authenticated
  using ((select auth.uid()) = user_id);
create policy marks_insert on public.marks for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy marks_update on public.marks for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke all on public.quiz_attempts, public.marks from anon, authenticated;
grant select, insert, delete on public.quiz_attempts to authenticated;
grant select, insert, update on public.marks to authenticated;
