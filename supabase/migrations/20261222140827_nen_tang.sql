-- Nền tảng: cài đặt, nhật ký giờ học, sổ chi phí AI.
-- Quyền: chỉ người đăng nhập, và chỉ dòng của chính mình.

create table public.settings (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  exam_date date,
  hours_per_week numeric(4, 1) not null default 8.5 check (hours_per_week > 0 and hours_per_week <= 60),
  budget_warn_usd numeric(6, 2) not null default 7 check (budget_warn_usd >= 0),
  budget_cap_usd numeric(6, 2) not null default 9 check (budget_cap_usd between 0 and 10),
  updated_at timestamptz not null default now()
);

create table public.study_log (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  studied_on date not null,
  minutes integer not null check (minutes between 1 and 720),
  skill text not null check (
    skill in ('listening', 'reading', 'writing', 'speaking', 'vocabulary', 'mock_test', 'french')
  ),
  note text not null default '' check (char_length(note) <= 500),
  created_at timestamptz not null default now()
);
create index study_log_user_day_idx on public.study_log (user_id, studied_on desc);

-- Mỗi lần gọi AI là một dòng. actual_usd còn trống thì tính theo estimate_usd,
-- nên một lời gọi bị đứt giữa chừng vẫn được tính tiền, không bao giờ tính thiếu.
create table public.usage_costs (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  month date not null,
  task text not null check (char_length(task) between 1 and 60),
  provider text not null check (provider in ('claude', 'gemini')),
  model text not null check (char_length(model) between 1 and 80),
  estimate_usd numeric(10, 6) not null check (estimate_usd > 0),
  actual_usd numeric(10, 6) check (actual_usd >= 0),
  input_tokens integer check (input_tokens >= 0),
  output_tokens integer check (output_tokens >= 0),
  created_at timestamptz not null default now(),
  settled_at timestamptz
);
create index usage_costs_user_month_idx on public.usage_costs (user_id, month);

alter table public.settings enable row level security;
alter table public.study_log enable row level security;
alter table public.usage_costs enable row level security;

create policy settings_select on public.settings for select to authenticated
  using ((select auth.uid()) = user_id);
create policy settings_insert on public.settings for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy settings_update on public.settings for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy study_log_select on public.study_log for select to authenticated
  using ((select auth.uid()) = user_id);
create policy study_log_insert on public.study_log for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy study_log_delete on public.study_log for delete to authenticated
  using ((select auth.uid()) = user_id);

create policy usage_costs_select on public.usage_costs for select to authenticated
  using ((select auth.uid()) = user_id);
create policy usage_costs_insert on public.usage_costs for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy usage_costs_update on public.usage_costs for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Supabase có thể tự cấp quyền rộng cho bảng mới, nên thu hồi hết rồi cấp đúng phần cần.
revoke all on public.settings, public.study_log, public.usage_costs from anon, authenticated;
grant select, insert, update on public.settings to authenticated;
grant select, insert, delete on public.study_log to authenticated;
grant select, insert on public.usage_costs to authenticated;
grant update (actual_usd, input_tokens, output_tokens, settled_at) on public.usage_costs to authenticated;

-- Tháng tính theo giờ Việt Nam.
create function public.current_month() returns date
language sql stable set search_path = ''
as $$ select date_trunc('month', now() at time zone 'Asia/Ho_Chi_Minh')::date $$;

create function public.budget_status()
returns table (spent_usd numeric, warn_usd numeric, cap_usd numeric)
language sql stable set search_path = ''
as $$
  select
    coalesce((
      select sum(coalesce(u.actual_usd, u.estimate_usd))
      from public.usage_costs u
      where u.user_id = (select auth.uid()) and u.month = public.current_month()
    ), 0),
    coalesce((select s.budget_warn_usd from public.settings s where s.user_id = (select auth.uid())), 7),
    coalesce((select s.budget_cap_usd from public.settings s where s.user_id = (select auth.uid())), 9)
$$;

-- Giữ chỗ chi phí TRƯỚC khi gọi AI. Trả null nếu khoản này làm vượt trần.
create function public.reserve_usage(p_task text, p_provider text, p_model text, p_estimate_usd numeric)
returns bigint
language plpgsql set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_spent numeric;
  v_cap numeric;
  v_id bigint;
begin
  if v_user is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  -- Hai lời gọi cùng lúc phải xếp hàng, nếu không cả hai đều thấy "còn tiền".
  perform pg_advisory_xact_lock(hashtextextended('usage:' || v_user::text, 0));
  select b.spent_usd, b.cap_usd into v_spent, v_cap from public.budget_status() b;
  if v_spent + p_estimate_usd > v_cap then
    return null;
  end if;
  insert into public.usage_costs (user_id, month, task, provider, model, estimate_usd)
  values (v_user, public.current_month(), p_task, p_provider, p_model, p_estimate_usd)
  returning id into v_id;
  return v_id;
end
$$;

-- Ghi chi phí thật sau khi gọi xong. Mỗi khoản chỉ chốt một lần.
create function public.settle_usage(p_id bigint, p_actual_usd numeric, p_input_tokens integer, p_output_tokens integer)
returns void
language plpgsql set search_path = ''
as $$
begin
  update public.usage_costs
  set actual_usd = p_actual_usd, input_tokens = p_input_tokens,
      output_tokens = p_output_tokens, settled_at = now()
  where id = p_id and settled_at is null;
  if not found then
    raise exception 'usage % not found or already settled', p_id;
  end if;
end
$$;

-- Tác vụ hằng ngày gọi hàm này để gói miễn phí không bị tạm dừng. Không đọc dữ liệu nào.
create function public.ping() returns timestamptz
language sql stable set search_path = ''
as $$ select now() $$;

revoke execute on function
  public.current_month(), public.budget_status(), public.ping(),
  public.reserve_usage(text, text, text, numeric),
  public.settle_usage(bigint, numeric, integer, integer)
from public, anon, authenticated;
grant execute on function
  public.current_month(), public.budget_status(),
  public.reserve_usage(text, text, text, numeric),
  public.settle_usage(bigint, numeric, integer, integer)
to authenticated;
grant execute on function public.ping() to anon, authenticated;
