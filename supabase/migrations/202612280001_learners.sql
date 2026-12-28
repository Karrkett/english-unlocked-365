begin;
create table public.profiles (
 user_id uuid primary key references auth.users on delete cascade,
 display_name text not null check(char_length(trim(display_name)) between 1 and 50),
 picture text not null default '' check (picture='' or (picture like 'data:image/jpeg;base64,%' and length(picture)<150000)),
 onboarded boolean not null, revision bigint not null default 1
);
create table public.user_preferences (
 user_id uuid primary key references auth.users on delete cascade,
 proficiency text not null, goal text not null, daily_minutes int not null check(daily_minutes between 1 and 180),
 timezone text not null, language text not null check(language in ('th','en')), last_lesson int check(last_lesson between 0 and 371)
);
create table public.lesson_progress (
 user_id uuid references auth.users on delete cascade, lesson_id int check(lesson_id between 0 and 371),
 step int not null check(step between 0 and 7), completed boolean not null, primary key(user_id,lesson_id)
);
create table public.learning_activity (
 user_id uuid references auth.users on delete cascade, study_day date, steps int not null check(steps>0),primary key(user_id,study_day)
);
create table public.vocabulary_progress (
 user_id uuid references auth.users on delete cascade, word text check(length(word) between 1 and 180),
 saved boolean not null, learned boolean not null, difficult boolean not null, primary key(user_id,word)
);
create table public.quiz_results (
 user_id uuid references auth.users on delete cascade, lesson_id int check(lesson_id between 0 and 371),
 score int not null check(score between 0 and 100),primary key(user_id,lesson_id)
);
create table public.listening_history (
 user_id uuid references auth.users on delete cascade, lesson_id int check(lesson_id between 0 and 371),
 first_at timestamptz not null default now(),primary key(user_id,lesson_id)
);
create table public.speaking_history (
 user_id uuid references auth.users on delete cascade, lesson_id int check(lesson_id between 0 and 371),
 first_at timestamptz not null default now(),primary key(user_id,lesson_id)
);
create table public.placement_results (
 user_id uuid primary key references auth.users on delete cascade, correct int not null check(correct between 0 and 3)
);
do $$
declare tbl text;
begin
 foreach tbl in array array['profiles','user_preferences','lesson_progress','learning_activity','vocabulary_progress','quiz_results','listening_history','speaking_history','placement_results'] loop
 execute format('alter table public.%I enable row level security',tbl);
 execute format('revoke all on public.%I from public, anon, authenticated',tbl);
 execute format('grant select on public.%I to authenticated',tbl);
 execute format('create policy own_rows on public.%I for select to authenticated using ((select auth.uid())=user_id)',tbl);
 end loop;
end $$;

create function public.read_learner(owner_id uuid) returns jsonb language sql stable security invoker set search_path='' as $$
 select jsonb_build_object('rev',p.revision,'state',jsonb_strip_nulls(jsonb_build_object(
 'name',p.display_name,'picture',p.picture,'ready',p.onboarded,'language',u.language,'zone',u.timezone,
 'level',u.proficiency,'minutes',u.daily_minutes,'goal',u.goal,'last',u.last_lesson,
 'placement',(select correct from public.placement_results where user_id=owner_id),
 'steps',(select jsonb_object_agg(lesson_id,step) from public.lesson_progress where user_id=owner_id),
 'done',(select jsonb_agg(lesson_id order by lesson_id) from public.lesson_progress where user_id=owner_id and completed),
 'activity',(select jsonb_object_agg(study_day,steps) from public.learning_activity where user_id=owner_id),
 'scores',(select jsonb_object_agg(lesson_id,score) from public.quiz_results where user_id=owner_id),
 'saved',(select jsonb_agg(word) from public.vocabulary_progress where user_id=owner_id and saved),
 'learned',(select jsonb_agg(word) from public.vocabulary_progress where user_id=owner_id and learned),
 'hard',(select jsonb_agg(word) from public.vocabulary_progress where user_id=owner_id and difficult),
 'listened',(select jsonb_agg(lesson_id) from public.listening_history where user_id=owner_id),
 'spoken',(select jsonb_agg(lesson_id) from public.speaking_history where user_id=owner_id)
 ))) from public.profiles p join public.user_preferences u using(user_id)
 where p.user_id=owner_id and owner_id=auth.uid()
$$;

-- All writes share a per-account lock and a compare-and-swap revision.
create function public.save_learner(owner_id uuid,expected bigint,payload jsonb)
returns bigint language plpgsql security definer set search_path='' as $$
declare current_rev bigint;
begin
 if auth.uid() is null or owner_id is distinct from auth.uid() then raise exception 'Forbidden'; end if;
 perform pg_advisory_xact_lock(hashtextextended(owner_id::text,0));
 select revision into current_rev from public.profiles where user_id=owner_id;
 if expected is distinct from coalesce(current_rev,0) then return -1; end if;
 if not exists(select 1 from pg_timezone_names where name=payload->>'zone') then raise exception 'Invalid timezone'; end if;
 insert into public.profiles values(owner_id,payload->>'name',payload->>'picture',(payload->>'ready')::boolean,expected+1)
 on conflict(user_id) do update set display_name=excluded.display_name,picture=excluded.picture,onboarded=excluded.onboarded,revision=excluded.revision;
 insert into public.user_preferences values(owner_id,payload->>'level',payload->>'goal',(payload->>'minutes')::int,payload->>'zone',payload->>'language',(payload->>'last')::int)
 on conflict(user_id) do update set proficiency=excluded.proficiency,goal=excluded.goal,daily_minutes=excluded.daily_minutes,timezone=excluded.timezone,language=excluded.language,last_lesson=excluded.last_lesson;
 delete from public.lesson_progress where user_id=owner_id and not ((payload->'steps') ? lesson_id::text);
 insert into public.lesson_progress select owner_id,key::int,value::int,(payload->'done') @> jsonb_build_array(key::int) from jsonb_each_text(payload->'steps')
 on conflict(user_id,lesson_id) do update set step=excluded.step,completed=excluded.completed where (lesson_progress.step,lesson_progress.completed) is distinct from (excluded.step,excluded.completed);
 delete from public.learning_activity where user_id=owner_id and not ((payload->'activity') ? study_day::text);
 insert into public.learning_activity select owner_id,key::date,value::int from jsonb_each_text(payload->'activity')
 on conflict(user_id,study_day) do update set steps=excluded.steps where learning_activity.steps<>excluded.steps;
 delete from public.vocabulary_progress where user_id=owner_id and not ((payload->'saved') ? word or (payload->'learned') ? word or (payload->'hard') ? word);
 insert into public.vocabulary_progress select distinct owner_id,w,(payload->'saved') ? w,(payload->'learned') ? w,(payload->'hard') ? w
 from jsonb_array_elements_text((payload->'saved')||(payload->'learned')||(payload->'hard')) as words(w)
 on conflict(user_id,word) do update set saved=excluded.saved,learned=excluded.learned,difficult=excluded.difficult
 where (vocabulary_progress.saved,vocabulary_progress.learned,vocabulary_progress.difficult) is distinct from (excluded.saved,excluded.learned,excluded.difficult);
 delete from public.quiz_results where user_id=owner_id and not ((payload->'scores') ? lesson_id::text);
 insert into public.quiz_results select owner_id,key::int,value::int from jsonb_each_text(payload->'scores')
 on conflict(user_id,lesson_id) do update set score=excluded.score where quiz_results.score<>excluded.score;
 delete from public.listening_history where user_id=owner_id and not ((payload->'listened') @> jsonb_build_array(lesson_id));
 insert into public.listening_history(user_id,lesson_id) select owner_id,value::int from jsonb_array_elements_text(payload->'listened') on conflict do nothing;
 delete from public.speaking_history where user_id=owner_id and not ((payload->'spoken') @> jsonb_build_array(lesson_id));
 insert into public.speaking_history(user_id,lesson_id) select owner_id,value::int from jsonb_array_elements_text(payload->'spoken') on conflict do nothing;
 if payload->>'placement' is not null then
 insert into public.placement_results values(owner_id,(payload->>'placement')::int)
 on conflict(user_id) do update set correct=excluded.correct;
 else delete from public.placement_results where user_id=owner_id; end if;
 return expected+1;
end $$;

create function public.delete_own_account(owner_id uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or auth.uid() is distinct from owner_id then raise exception 'Forbidden'; end if;
 delete from auth.users where id=auth.uid();
end $$;
revoke all on function public.read_learner(uuid),public.save_learner(uuid,bigint,jsonb),public.delete_own_account(uuid) from public,anon;
grant execute on function public.read_learner(uuid),public.save_learner(uuid,bigint,jsonb),public.delete_own_account(uuid) to authenticated;
commit;
