-- Run only against a disposable Supabase test database with the migration installed.
begin;
insert into auth.users(id) values ('10000000-0000-4000-8000-000000000001'),('20000000-0000-4000-8000-000000000002');
set local role authenticated;
set local request.jwt.claims = '{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated"}';
do $$
declare
 a uuid:=auth.uid();
 sample jsonb:='{"name":"Test","picture":"","ready":true,"level":"B1","goal":"work","minutes":20,"zone":"Asia/Bangkok","language":"th","last":0,"steps":{"0":0},"done":[0],"scores":{"0":100},"activity":{"2026-04-01":8},"saved":["venue"],"learned":["venue"],"hard":[],"spoken":[0],"listened":[0],"placement":2}';
begin
 assert public.save_learner(a,0,sample)=1;
 assert public.save_learner(a,1,sample)=2;
 assert public.save_learner(a,1,sample)=-1;
 assert (select count(*) from public.lesson_progress)=1;
 assert (public.read_learner(a)->'state'->'done')='[0]'::jsonb;
end $$;
set local request.jwt.claims = '{"sub":"20000000-0000-4000-8000-000000000002","role":"authenticated"}';
do $$
declare
 a uuid:='10000000-0000-4000-8000-000000000001';
 tbl text;
 n integer;
begin
 foreach tbl in array array['profiles','user_preferences','lesson_progress','learning_activity','vocabulary_progress','quiz_results','listening_history','speaking_history','placement_results'] loop
 execute format('select count(*) from public.%I',tbl) into n;
 assert n=0;
 end loop;
 assert public.read_learner(a) is null;
 begin perform public.save_learner(a,2,'{}');raise exception 'Unexpected access'; exception when raise_exception then assert sqlerrm='Forbidden';end;
 begin perform public.delete_own_account(a);raise exception 'Unexpected access'; exception when raise_exception then assert sqlerrm='Forbidden';end;
end $$;
rollback;
