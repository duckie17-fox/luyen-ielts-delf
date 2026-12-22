-- Bài viết đã nộp và sổ lỗi. Sổ lỗi dùng chung cho mọi kỹ năng và hai thứ tiếng.

create table public.writing_attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  parent_id bigint references public.writing_attempts (id) on delete set null, -- bài gốc nếu là bài viết lại
  prompt_id text not null check (char_length(prompt_id) between 1 and 40),
  task smallint not null check (task in (1, 2)),
  title text not null check (char_length(title) between 1 and 200),
  prompt text not null check (char_length(prompt) between 1 and 4000),
  figure jsonb,
  essay text not null check (char_length(essay) between 1 and 12000),
  words integer not null check (words > 0),
  minutes integer not null default 0 check (minutes between 0 and 720),
  grading_started_at timestamptz, -- đang chấm; giữ để một bài không bị chấm và tính tiền hai lần
  feedback jsonb,
  band numeric(2, 1) check (band between 0 and 9),
  model text,
  rubric_version text,
  teacher_band numeric(2, 1) check (teacher_band between 0 and 9),
  created_at timestamptz not null default now()
);
create index writing_attempts_user_idx on public.writing_attempts (user_id, id desc);
create index writing_attempts_parent_idx on public.writing_attempts (parent_id);

create table public.errors (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  writing_id bigint references public.writing_attempts (id) on delete cascade,
  position smallint not null,
  lang text not null check (lang in ('en', 'fr')),
  category text not null check (char_length(category) between 1 and 30),
  severity text not null check (severity in ('meaning', 'frequent', 'minor')),
  quote text not null,
  fix text not null,
  sentence text not null, -- câu chứa lỗi, để ôn mà không cần mở lại bài
  detail jsonb not null,
  box smallint not null default 0 check (box between 0 and 5),
  due_on date not null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index errors_user_due_idx on public.errors (user_id, due_on);
create index errors_writing_idx on public.errors (writing_id);

alter table public.writing_attempts enable row level security;
alter table public.errors enable row level security;

create policy writing_attempts_select on public.writing_attempts for select to authenticated
  using ((select auth.uid()) = user_id);
create policy writing_attempts_insert on public.writing_attempts for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy writing_attempts_update on public.writing_attempts for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy writing_attempts_delete on public.writing_attempts for delete to authenticated
  using ((select auth.uid()) = user_id);

create policy errors_select on public.errors for select to authenticated
  using ((select auth.uid()) = user_id);
create policy errors_insert on public.errors for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy errors_update on public.errors for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke all on public.writing_attempts, public.errors from anon, authenticated;
grant select, insert, delete on public.writing_attempts to authenticated;
grant update (grading_started_at, feedback, band, model, rubric_version, teacher_band)
  on public.writing_attempts to authenticated;
grant select, insert on public.errors to authenticated;
grant update (box, due_on, reviewed_at) on public.errors to authenticated;

-- Nhận quyền chấm một bài. Trả false nếu bài đã chấm hoặc đang được chấm.
-- Quá 6 phút coi như lần chấm trước đã chết (Vercel dừng hàm sau 5 phút).
create function public.claim_grading(p_id bigint) returns boolean
language plpgsql set search_path = ''
as $$
begin
  update public.writing_attempts
  set grading_started_at = now()
  where id = p_id and feedback is null
    and (grading_started_at is null or grading_started_at < now() - interval '6 minutes');
  return found;
end
$$;

-- Lưu kết quả chấm và đưa lỗi vào sổ trong cùng một giao dịch. Lỗi ôn lần đầu vào ngày mai.
create function public.save_feedback(
  p_id bigint, p_feedback jsonb, p_band numeric, p_model text, p_rubric_version text, p_errors jsonb
) returns void
language plpgsql set search_path = ''
as $$
begin
  update public.writing_attempts
  set feedback = p_feedback, band = p_band, model = p_model,
      rubric_version = p_rubric_version, grading_started_at = null
  where id = p_id and feedback is null;
  if not found then
    raise exception 'attempt % not found or already graded', p_id;
  end if;
  insert into public.errors (writing_id, position, lang, category, severity, quote, fix, sentence, detail, due_on)
  select p_id, e.position, 'en', e.category, e.severity, e.quote, e.fix, e.sentence, e.detail,
    (now() at time zone 'Asia/Ho_Chi_Minh')::date + 1
  from jsonb_to_recordset(p_errors) as e(
    position smallint, category text, severity text, quote text, fix text, sentence text, detail jsonb
  );
end
$$;

revoke execute on function
  public.claim_grading(bigint), public.save_feedback(bigint, jsonb, numeric, text, text, jsonb)
from public, anon, authenticated;
grant execute on function
  public.claim_grading(bigint), public.save_feedback(bigint, jsonb, numeric, text, text, jsonb)
to authenticated;
