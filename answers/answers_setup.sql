-- 학생 답 모으기 + 함께 보기 · 설치 SQL (한 번에)
-- 내 Supabase 프로젝트의 SQL Editor 에 이 글을 통째로 붙여 넣고 Run 을 누릅니다. 여러 번 돌려도 됩니다.
-- 맨 아래 결과에 「설치 끝」 한 줄이 나오면 됩니다.

-- 1. 방과 답
--
-- 표 두 개(방 · 답)는 아무도 직접 읽거나 쓸 수 없게 막고, 아래 함수 여섯 개로만 다룬다.
--   선생님: ans_open(방 열기) · ans_set_cur(지금 질문 바꾸기) · ans_list(답 모아보기) · ans_close(방 지우기)
--   학생  : ans_room(지금 질문 보기) · ans_submit(답 보내기)
-- 선생님 함수는 방을 열 때 받은 열쇠(teacher_key)가 맞아야 움직인다. 학생 함수는 열쇠를 돌려주지 않는다.
-- 학생 이름은 받지 않는다. 번호(num)는 선생님이 「번호 받기」를 켰을 때만 들어온다.
-- 30일 넘게 쓰지 않은 방은 새 방을 열 때 답과 함께 지워진다.
-- 아래 4번(쓰임 한도)과 5번(함께 보기)이 1~3번의 함수를 다시 정의한다. 처음부터 끝까지 한 번에 돌린다.

create table if not exists public.ans_rooms (
  code        text primary key,
  teacher_key text not null,
  title       text not null default '',
  cur         jsonb,
  use_number  boolean not null default false,
  created_at  timestamptz not null default now(),
  touched_at  timestamptz not null default now()
);

create table if not exists public.ans_answers (
  id         bigint generated always as identity primary key,
  code       text not null references public.ans_rooms(code) on delete cascade,
  qid        text not null,
  kind       text not null,
  prompt     text not null default '',
  body       text not null,
  num        text,
  device     text not null,
  created_at timestamptz not null default now()
);
create index if not exists ans_answers_code_idx on public.ans_answers(code, id);
create index if not exists ans_answers_device_idx on public.ans_answers(device, created_at);

alter table public.ans_rooms   enable row level security;
alter table public.ans_answers enable row level security;
revoke all on public.ans_rooms, public.ans_answers from anon, authenticated;

-- 방 열기: 6자리 코드와 선생님 열쇠를 돌려준다
create or replace function public.ans_open(p_title text, p_use_number boolean)
returns table(room_code text, room_key text)
language plpgsql security definer set search_path = public as $$
declare
  c text;
  abc text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  i int;
begin
  delete from ans_rooms where touched_at < now() - interval '30 days';
  loop
    c := '';
    for i in 1..6 loop
      c := c || substr(abc, 1 + floor(random() * length(abc))::int, 1);
    end loop;
    exit when not exists (select 1 from ans_rooms r where r.code = c);
  end loop;
  room_code := c;
  room_key := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  insert into ans_rooms(code, teacher_key, title, use_number)
  values (c, room_key, left(coalesce(p_title, ''), 120), coalesce(p_use_number, false));
  return next;
end $$;

-- 지금 질문 바꾸기(선생님 화면이 질문 단계에 오면 부른다). 정답은 넣지 않는다.
create or replace function public.ans_set_cur(p_code text, p_key text, p_cur jsonb)
returns boolean
language sql security definer set search_path = public as $$
  update ans_rooms set cur = p_cur, touched_at = now()
  where code = upper(p_code) and teacher_key = p_key
  returning true;
$$;

-- 방 보기(학생): 제목 · 지금 질문 · 번호 받기 여부만
create or replace function public.ans_room(p_code text)
returns table(title text, cur jsonb, use_number boolean)
language sql security definer set search_path = public stable as $$
  select r.title, r.cur, r.use_number from ans_rooms r where r.code = upper(p_code);
$$;

-- 답 보내기(학생): 질문 보내기(ask)는 여러 번, 나머지는 같은 기기의 앞 답을 바꿔 쓴다
create or replace function public.ans_submit(p_code text, p_qid text, p_kind text, p_prompt text, p_body text, p_num text, p_device text)
returns boolean
language plpgsql security definer set search_path = public as $$
declare c text := upper(p_code);
begin
  if not exists (select 1 from ans_rooms r where r.code = c) then return false; end if;
  if p_kind not in ('choice', 'predict', 'blank', 'text', 'ask') then return false; end if;
  if coalesce(length(trim(p_body)), 0) = 0 or length(p_body) > 500 then return false; end if;
  if coalesce(length(p_device), 0) < 8 then return false; end if;
  -- 한 기기가 10초에 8번 넘게 보내면 받지 않는다
  if (select count(*) from ans_answers a where a.device = p_device and a.created_at > now() - interval '10 seconds') >= 8 then
    return false;
  end if;
  if p_kind <> 'ask' then
    delete from ans_answers a where a.code = c and a.qid = p_qid and a.device = p_device;
  end if;
  insert into ans_answers(code, qid, kind, prompt, body, num, device)
  values (c, left(p_qid, 40), p_kind, left(coalesce(p_prompt, ''), 300), trim(p_body),
          left(nullif(trim(coalesce(p_num, '')), ''), 10), left(p_device, 40));
  update ans_rooms set touched_at = now() where code = c;
  return true;
end $$;

-- 답 모아보기(선생님): p_since 보다 뒤에 들어온 답만
create or replace function public.ans_list(p_code text, p_key text, p_since bigint default 0)
returns table(id bigint, qid text, kind text, prompt text, body text, num text, device text, created_at timestamptz)
language sql security definer set search_path = public stable as $$
  select a.id, a.qid, a.kind, a.prompt, a.body, a.num, a.device, a.created_at
  from ans_answers a join ans_rooms r on r.code = a.code
  where r.code = upper(p_code) and r.teacher_key = p_key and a.id > coalesce(p_since, 0)
  order by a.id;
$$;

-- 방 지우기(선생님): 답도 함께 지워진다
create or replace function public.ans_close(p_code text, p_key text)
returns boolean
language sql security definer set search_path = public as $$
  delete from ans_rooms where code = upper(p_code) and teacher_key = p_key
  returning true;
$$;

revoke all on function public.ans_open(text, boolean)                              from public;
revoke all on function public.ans_set_cur(text, text, jsonb)                       from public;
revoke all on function public.ans_room(text)                                       from public;
revoke all on function public.ans_submit(text, text, text, text, text, text, text) from public;
revoke all on function public.ans_list(text, text, bigint)                         from public;
revoke all on function public.ans_close(text, text)                                from public;
grant execute on function public.ans_open(text, boolean)                              to anon, authenticated;
grant execute on function public.ans_set_cur(text, text, jsonb)                       to anon, authenticated;
grant execute on function public.ans_room(text)                                       to anon, authenticated;
grant execute on function public.ans_submit(text, text, text, text, text, text, text) to anon, authenticated;
grant execute on function public.ans_list(text, text, bigint)                         to anon, authenticated;
grant execute on function public.ans_close(text, text)                                to anon, authenticated;


-- 2. 실시간 참여 학생 확인
--
-- 더하는 것: 지금 보고 있는 학생 수와 나간 학생(번호)을 선생님이 볼 수 있게
--   ans_people       : 방마다 기기 한 줄(번호 · 보는 중/나감 · 마지막 신호 시각 · 나간 횟수). 직접 접근은 막는다.
--   ans_room_ping    : 학생 페이지가 2초마다 부른다. 방 정보를 돌려주면서 「보는 중」 신호를 남긴다.
--                      다른 앱으로 넘어가거나 창을 닫으면 state='away' 로 한 번 부른다.
--   ans_people_list  : 선생님이 방 열쇠로 기기 목록을 본다(ago = 마지막 신호 뒤 지난 초).
-- 방을 지우면(ans_close) 이 줄들도 함께 지워진다.

create table if not exists public.ans_people (
  code       text not null references public.ans_rooms(code) on delete cascade,
  device     text not null,
  num        text,
  state      text not null default 'here',
  joined_at  timestamptz not null default now(),
  seen_at    timestamptz not null default now(),
  left_count int not null default 0,
  primary key (code, device)
);
alter table public.ans_people enable row level security;
revoke all on public.ans_people from anon, authenticated;

create or replace function public.ans_room_ping(p_code text, p_device text, p_num text, p_state text)
returns table(title text, cur jsonb, use_number boolean)
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare
  c text := upper(p_code);
  s text := case when p_state = 'away' then 'away' else 'here' end;
begin
  if not exists (select 1 from ans_rooms r where r.code = c) then return; end if;
  if coalesce(length(p_device), 0) >= 8 then
    insert into ans_people as p (code, device, num, state, seen_at)
    values (c, left(p_device, 40), left(nullif(trim(coalesce(p_num, '')), ''), 10), s, now())
    on conflict (code, device) do update
      set num = coalesce(excluded.num, p.num),
          left_count = p.left_count + case when excluded.state = 'away' and p.state <> 'away' then 1 else 0 end,
          state = excluded.state,
          seen_at = now();
  end if;
  return query select r.title, r.cur, r.use_number from ans_rooms r where r.code = c;
end $$;

create or replace function public.ans_people_list(p_code text, p_key text)
returns table(device text, num text, state text, ago int, left_count int)
language sql security definer set search_path = public stable as $$
  select p.device, p.num, p.state, extract(epoch from (now() - p.seen_at))::int, p.left_count
  from ans_people p join ans_rooms r on r.code = p.code
  where r.code = upper(p_code) and r.teacher_key = p_key
  order by p.joined_at;
$$;

revoke all on function public.ans_room_ping(text, text, text, text) from public;
revoke all on function public.ans_people_list(text, text)           from public;
grant execute on function public.ans_room_ping(text, text, text, text) to anon, authenticated;
grant execute on function public.ans_people_list(text, text)           to anon, authenticated;

-- 서버가 새 표·함수를 바로 알아보게 한다
notify pgrst, 'reload schema';

-- 확인: 아래가 ans_people_list, ans_room_ping 두 줄을 돌려주면 끝
select proname from pg_proc where proname in ('ans_room_ping', 'ans_people_list') order by 1;


-- 3. 답 종류 넓히기(그래프 예측)
--
-- 바꾸는 것: 답 종류 이름을 다섯 가지로 묶어 두던 것을 「영어 소문자 2~12자」로 넓힌다.
--   그래프 예측(sketch)부터 받고, 앞으로 새 종류를 더해도 SQL 을 다시 돌리지 않게 한다.
--   나머지(빈 답·500자 넘는 답·짧은 기기 값 거부, 10초에 8번 제한, 같은 기기 앞 답 바꿔 쓰기)는 그대로.

create or replace function public.ans_submit(p_code text, p_qid text, p_kind text, p_prompt text, p_body text, p_num text, p_device text)
returns boolean
language plpgsql security definer set search_path = public as $$
declare c text := upper(p_code);
begin
  if not exists (select 1 from ans_rooms r where r.code = c) then return false; end if;
  if coalesce(p_kind, '') !~ '^[a-z]{2,12}$' then return false; end if;
  if coalesce(length(trim(p_body)), 0) = 0 or length(p_body) > 500 then return false; end if;
  if coalesce(length(p_device), 0) < 8 then return false; end if;
  -- 한 기기가 10초에 8번 넘게 보내면 받지 않는다
  if (select count(*) from ans_answers a where a.device = p_device and a.created_at > now() - interval '10 seconds') >= 8 then
    return false;
  end if;
  if p_kind <> 'ask' then
    delete from ans_answers a where a.code = c and a.qid = left(p_qid, 40) and a.device = left(p_device, 40);
  end if;
  insert into ans_answers(code, qid, kind, prompt, body, num, device)
  values (c, left(p_qid, 40), p_kind, left(coalesce(p_prompt, ''), 300), trim(p_body),
          left(nullif(trim(coalesce(p_num, '')), ''), 10), left(p_device, 40));
  update ans_rooms set touched_at = now() where code = c;
  return true;
end $$;

revoke all on function public.ans_submit(text, text, text, text, text, text, text) from public;
grant execute on function public.ans_submit(text, text, text, text, text, text, text) to anon, authenticated;

-- 서버가 바뀐 함수를 바로 알아보게 한다
notify pgrst, 'reload schema';

-- 4. 쓰임 한도
--
-- 공개된 주소라 누구나 함수를 부를 수 있다. 장난이나 자동 프로그램이 서버를 채우지 못하게 한도를 둔다.
--   방 열기      : 한 접속 주소에서 10분에 40개, 하루 300개. 서버 전체 5,000개.
--   지금 질문    : 8,000자까지.
--   답 보내기    : 답 하나 500자(화면에 표시하기는 6,000자). 방 하나에 10초 240개, 모두 6,000개. 한 접속 주소에서 10분에 4,000개.
--   보는 중 신호 : 방 하나에 기기 400대까지. 같은 기기의 신호는 5초에 한 번만 적는다.
-- 접속 주소는 그대로 남기지 않는다. 소금을 섞은 md5 값으로만 세고, 이틀이 지나면 지운다.

create table if not exists public.rl_salt (id int primary key default 1 check (id = 1), salt text not null);
insert into public.rl_salt(id, salt) values (1, replace(gen_random_uuid()::text, '-', '')) on conflict (id) do nothing;
create table if not exists public.rl_hits (
  what text not null, who text not null, slot bigint not null,
  n int not null default 0, at timestamptz not null default now(),
  primary key (what, who, slot)
);
alter table public.rl_salt enable row level security;
alter table public.rl_hits enable row level security;
revoke all on public.rl_salt, public.rl_hits from anon, authenticated;

-- 이 요청을 보낸 접속 주소의 표시(md5). 주소를 알 수 없으면 모두 같은 값이 되어 전체 한도처럼 움직인다.
create or replace function public.rl_who()
returns text
language plpgsql security definer set search_path = public as $$
declare h json; ip text;
begin
  begin h := nullif(current_setting('request.headers', true), '')::json; exception when others then h := null; end;
  ip := coalesce(nullif(h->>'cf-connecting-ip', ''), nullif(h->>'x-real-ip', ''),
                 nullif(trim(split_part(coalesce(h->>'x-forwarded-for', ''), ',', 1)), ''), 'none');
  return md5(ip || (select salt from rl_salt where id = 1));
end $$;

-- p_what 을 p_minutes 분 동안 p_limit 번까지만. 넘었으면 false.
create or replace function public.rl_ok(p_what text, p_limit int, p_minutes int, p_who text default null)
returns boolean
language plpgsql security definer set search_path = public as $$
declare c int; sl bigint := floor(extract(epoch from now()) / (p_minutes * 60))::bigint;
begin
  insert into rl_hits as r (what, who, slot, n) values (p_what || ':' || p_minutes, coalesce(p_who, rl_who()), sl, 1)
  on conflict (what, who, slot) do update set n = r.n + 1, at = now()
  returning r.n into c;
  if random() < 0.02 then delete from rl_hits where at < now() - interval '2 days'; end if;
  return c <= p_limit;
end $$;
revoke all on function public.rl_who()                    from public, anon, authenticated;
revoke all on function public.rl_ok(text, int, int, text) from public, anon, authenticated;

-- 방을 열 수 있는 사이트. 비어 있으면(처음 상태) 어디서 연 화면이든 방을 연다.
-- 한 줄이라도 넣으면 그 사이트에 올린 화면에서만 방이 열린다(더블클릭으로 연 파일도 막힌다).
-- 내 Supabase 를 내 사이트의 화면만 쓰게 하려면, 아래 줄의 주소를 내 사이트로 바꿔 따로 돌린다.
--   insert into public.ans_allow(origin) values ('https://내아이디.github.io') on conflict do nothing;
-- 되돌리려면: delete from public.ans_allow;
create table if not exists public.ans_allow (origin text primary key);
alter table public.ans_allow enable row level security;
revoke all on table public.ans_allow from public, anon, authenticated;

create or replace function public.ans_open(p_title text, p_use_number boolean)
returns table(room_code text, room_key text)
language plpgsql security definer set search_path = public as $$
declare
  c text;
  abc text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  i int;
  h json;
  o text;
  rf text;
begin
  delete from ans_rooms where touched_at < now() - interval '30 days';
  if exists (select 1 from ans_allow) then                      -- 정해 둔 사이트에서 온 요청만 방을 연다
    h := nullif(current_setting('request.headers', true), '')::json;
    o := lower(coalesce(h->>'origin', ''));
    rf := lower(coalesce(h->>'referer', ''));
    if not exists (select 1 from ans_allow a where lower(a.origin) = o or left(rf, length(a.origin) + 1) = lower(a.origin) || '/') then
      raise exception 'own';
    end if;
  end if;
  if not rl_ok('open', 40, 10) then raise exception 'busy'; end if;
  if not rl_ok('open', 300, 1440) then raise exception 'busy'; end if;
  if (select count(*) from ans_rooms) >= 5000 then raise exception 'full'; end if;
  loop
    c := '';
    for i in 1..6 loop
      c := c || substr(abc, 1 + floor(random() * length(abc))::int, 1);
    end loop;
    exit when not exists (select 1 from ans_rooms r where r.code = c);
  end loop;
  room_code := c;
  room_key := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  insert into ans_rooms(code, teacher_key, title, use_number)
  values (c, room_key, left(coalesce(p_title, ''), 120), coalesce(p_use_number, false));
  return next;
end $$;

create or replace function public.ans_set_cur(p_code text, p_key text, p_cur jsonb)
returns boolean
language sql security definer set search_path = public as $$
  update ans_rooms set cur = p_cur, touched_at = now()
  where code = upper(p_code) and teacher_key = p_key and coalesce(length(p_cur::text), 0) <= 8000
  returning true;
$$;

create or replace function public.ans_submit(p_code text, p_qid text, p_kind text, p_prompt text, p_body text, p_num text, p_device text)
returns boolean
language plpgsql security definer set search_path = public as $$
declare
  c text := upper(p_code);
  d text := left(coalesce(p_device, ''), 40);
  q text := left(coalesce(p_qid, ''), 40);
  mx int := case when p_kind = 'mark' then 6000 else 500 end;
begin
  if not exists (select 1 from ans_rooms r where r.code = c) then return false; end if;
  if coalesce(p_kind, '') !~ '^[a-z]{2,12}$' then return false; end if;
  if coalesce(length(trim(p_body)), 0) = 0 or length(p_body) > mx then return false; end if;
  if length(d) < 8 or length(q) = 0 then return false; end if;
  -- 한 기기가 10초에 8번 넘게 보내면 받지 않는다
  if (select count(*) from ans_answers a where a.device = d and a.created_at > now() - interval '10 seconds') >= 8 then return false; end if;
  -- 방 하나에 10초 240개, 모두 6,000개까지
  if (select count(*) from ans_answers a where a.code = c and a.created_at > now() - interval '10 seconds') >= 240 then return false; end if;
  if (select count(*) from ans_answers a where a.code = c) >= 6000 then return false; end if;
  if not rl_ok('submit', 4000, 10) then return false; end if;
  if p_kind <> 'ask' then
    delete from ans_answers a where a.code = c and a.qid = q and a.device = d;
  end if;
  insert into ans_answers(code, qid, kind, prompt, body, num, device)
  values (c, q, p_kind, left(coalesce(p_prompt, ''), 300), trim(p_body),
          left(nullif(trim(coalesce(p_num, '')), ''), 10), d);
  update ans_rooms set touched_at = now() where code = c;
  return true;
end $$;

create or replace function public.ans_room_ping(p_code text, p_device text, p_num text, p_state text)
returns table(title text, cur jsonb, use_number boolean)
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare
  c text := upper(p_code);
  d text := left(coalesce(p_device, ''), 40);
  s text := case when p_state = 'away' then 'away' else 'here' end;
begin
  if not exists (select 1 from ans_rooms r where r.code = c) then return; end if;
  if length(d) >= 8 and (exists (select 1 from ans_people p where p.code = c and p.device = d)
                         or (select count(*) from ans_people p where p.code = c) < 400) then
    insert into ans_people as p (code, device, num, state, seen_at)
    values (c, d, left(nullif(trim(coalesce(p_num, '')), ''), 10), s, now())
    on conflict (code, device) do update
      set num = coalesce(excluded.num, p.num),
          left_count = p.left_count + case when excluded.state = 'away' and p.state <> 'away' then 1 else 0 end,
          state = excluded.state,
          seen_at = now()
      -- 2초마다 오는 신호를 다 적지 않는다. 상태나 번호가 바뀌었거나 5초가 지났을 때만 적는다(서버 쓰기를 줄인다).
      where p.state <> excluded.state or p.seen_at < now() - interval '5 seconds'
         or (excluded.num is not null and excluded.num is distinct from p.num);
  end if;
  return query select r.title, r.cur, r.use_number from ans_rooms r where r.code = c;
end $$;

revoke all on function public.ans_open(text, boolean)                              from public;
revoke all on function public.ans_set_cur(text, text, jsonb)                       from public;
revoke all on function public.ans_submit(text, text, text, text, text, text, text) from public;
revoke all on function public.ans_room_ping(text, text, text, text)                from public;
grant execute on function public.ans_open(text, boolean)                              to anon, authenticated;
grant execute on function public.ans_set_cur(text, text, jsonb)                       to anon, authenticated;
grant execute on function public.ans_submit(text, text, text, text, text, text, text) to anon, authenticated;
grant execute on function public.ans_room_ping(text, text, text, text)                to anon, authenticated;


-- 5. 함께 보기(학생 기기에 같은 슬라이드)
--
-- 파일로 연 화면은 학생 기기가 직접 열 수 없다. 그래서 선생님 화면이 슬라이드 내용을 압축해 여기에 올리고,
-- 학생 페이지가 방 코드로 받아 띄운다. 방을 닫으면 함께 지워지고, 사흘 동안 쓰지 않은 방의 화면은 새 방을 열 때 지워진다.
--   ans_deck_put : 선생님이 방 열쇠로 조각을 올린다(조각 하나 200,000자, 12조각까지. 0번 조각을 올리면 앞의 것을 지운다).
--   ans_deck_get : 학생이 방 코드로 조각을 받는다.
--   ans_set_ink  : 선생님이 화면 위에 그은 빨간 펜 선(60,000자까지). ans_ink 로 학생이 받는다.
-- 서버 전체에 올라온 화면이 150 MB 를 넘으면 더 받지 않는다. 한 접속 주소에서 하루 240조각까지.

alter table public.ans_rooms add column if not exists ink jsonb;

create table if not exists public.ans_deck_parts (
  code  text not null references public.ans_rooms(code) on delete cascade,
  seq   int  not null,
  body  text not null,
  bytes int  not null,
  primary key (code, seq)
);
alter table public.ans_deck_parts enable row level security;
revoke all on public.ans_deck_parts from anon, authenticated;

create or replace function public.ans_deck_put(p_code text, p_key text, p_seq int, p_body text)
returns boolean
language plpgsql security definer set search_path = public as $$
declare c text := upper(p_code); n int := coalesce(length(p_body), 0);
begin
  if not exists (select 1 from ans_rooms r where r.code = c and r.teacher_key = p_key) then return false; end if;
  if p_seq is null or p_seq < 0 or p_seq >= 12 or n = 0 or n > 200000 then return false; end if;
  if not rl_ok('deck', 240, 1440) then return false; end if;
  if p_seq = 0 then
    delete from ans_deck_parts d where d.code = c;
    delete from ans_deck_parts d using ans_rooms r where r.code = d.code and r.touched_at < now() - interval '3 days';
  end if;
  if (select coalesce(sum(d.bytes), 0) from ans_deck_parts d) + n > 150000000 then return false; end if;
  insert into ans_deck_parts(code, seq, body, bytes) values (c, p_seq, p_body, n)
  on conflict (code, seq) do update set body = excluded.body, bytes = excluded.bytes;
  update ans_rooms set touched_at = now() where code = c;
  return true;
end $$;

create or replace function public.ans_deck_get(p_code text, p_seq int)
returns text
language sql security definer set search_path = public stable as $$
  select d.body from ans_deck_parts d where d.code = upper(p_code) and d.seq = p_seq;
$$;

create or replace function public.ans_set_ink(p_code text, p_key text, p_ink jsonb)
returns boolean
language sql security definer set search_path = public as $$
  update ans_rooms set ink = p_ink
  where code = upper(p_code) and teacher_key = p_key and coalesce(length(p_ink::text), 0) <= 60000
  returning true;
$$;

create or replace function public.ans_ink(p_code text)
returns jsonb
language sql security definer set search_path = public stable as $$
  select r.ink from ans_rooms r where r.code = upper(p_code);
$$;

revoke all on function public.ans_deck_put(text, text, int, text) from public;
revoke all on function public.ans_deck_get(text, int)             from public;
revoke all on function public.ans_set_ink(text, text, jsonb)      from public;
revoke all on function public.ans_ink(text)                       from public;
grant execute on function public.ans_deck_put(text, text, int, text) to anon, authenticated;
grant execute on function public.ans_deck_get(text, int)             to anon, authenticated;
grant execute on function public.ans_set_ink(text, text, jsonb)      to anon, authenticated;
grant execute on function public.ans_ink(text)                       to anon, authenticated;

-- 서버가 새 표·함수를 바로 알아보게 한다
notify pgrst, 'reload schema';

-- 확인: 「설치 끝」 한 줄이 나오면 됩니다
select case when (select count(*) from pg_proc where proname in ('ans_open','ans_set_cur','ans_room','ans_submit','ans_list','ans_close','ans_room_ping','ans_people_list','ans_deck_put','ans_deck_get','ans_set_ink','ans_ink','rl_ok','rl_who')) >= 14
             and (select prosrc from pg_proc where proname = 'ans_submit' limit 1) like '%rl_ok%'
            then '설치 끝' else '설치가 덜 됐습니다. 다시 Run 을 눌러 주세요' end as 확인;
