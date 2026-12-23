-- Kết quả luyện tập có điểm (ngữ pháp, kiểm tra xếp mức, nói, viết và nói DELF); điểm nhập tay từ đề bên ngoài;
-- câu ngữ pháp làm sai đi vào Sổ lỗi; hạn đăng ký thi và lần tải dữ liệu gần nhất.

create table public.practice_results (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('grammar', 'placement', 'speaking', 'delf')),
  item_id text not null check (char_length(item_id) between 1 and 40),
  correct smallint check (correct >= 0), -- null khi tự chấm, điểm nằm trong detail
  total smallint check (total between 1 and 200),
  detail jsonb not null default '{}' check (jsonb_typeof(detail) = 'object' and pg_column_size(detail) < 30000),
  created_at timestamptz not null default now(),
  check (correct <= total)
);
create index practice_results_user_idx on public.practice_results (user_id, kind, id desc);

create table public.external_scores (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  exam text not null check (exam in ('ielts', 'delf-a1', 'delf-a2', 'delf-b1', 'delf-b2')),
  kind text not null check (kind in ('self', 'mock', 'official')), -- tự chấm, đề thử, thi thật
  taken_on date not null,
  -- IELTS theo band 0 đến 9, DELF theo điểm 0 đến 25. Bỏ trống kỹ năng chưa làm.
  listening numeric(3, 1) check (listening between 0 and 25),
  reading numeric(3, 1) check (reading between 0 and 25),
  writing numeric(3, 1) check (writing between 0 and 25),
  speaking numeric(3, 1) check (speaking between 0 and 25),
  note text not null default '' check (char_length(note) <= 500),
  created_at timestamptz not null default now(),
  check (coalesce(listening, reading, writing, speaking) is not null),
  check (exam <> 'ielts' or greatest(listening, reading, writing, speaking) <= 9)
);
create index external_scores_user_idx on public.external_scores (user_id, taken_on);

alter table public.practice_results enable row level security;
alter table public.external_scores enable row level security;

create policy practice_results_select on public.practice_results for select to authenticated
  using ((select auth.uid()) = user_id);
create policy practice_results_insert on public.practice_results for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy practice_results_delete on public.practice_results for delete to authenticated
  using ((select auth.uid()) = user_id);
create policy external_scores_select on public.external_scores for select to authenticated
  using ((select auth.uid()) = user_id);
create policy external_scores_insert on public.external_scores for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy external_scores_delete on public.external_scores for delete to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.practice_results, public.external_scores from anon, authenticated;
grant select, insert, delete on public.practice_results, public.external_scores to authenticated;

-- Nguồn của lỗi không đến từ bài viết, ví dụ "en-articles:3". Làm sai lại thì dùng tiếp thẻ cũ, không thêm thẻ mới.
alter table public.errors add column source text check (char_length(source) between 1 and 40);
alter table public.errors add constraint errors_source_once unique (user_id, source);
alter table public.errors add constraint errors_one_origin check (writing_id is null or source is null);

-- Bài ngắn tiếng Pháp có tới 6 phần trong một đề.
alter table public.quiz_attempts drop constraint quiz_attempts_part_check;
alter table public.quiz_attempts add constraint quiz_attempts_part_check check (part between 1 and 20);

alter table public.settings add column registration_due date;
alter table public.settings add column exported_at timestamptz;
