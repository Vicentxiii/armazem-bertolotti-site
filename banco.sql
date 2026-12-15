create table config(id int primary key default 1 check(id=1), max_pessoas int not null, antecedencia_horas int not null);
create table horarios(dow int, hora time, capacidade int not null check(capacidade>=0), primary key(dow,hora));
create table bloqueios(data date primary key, motivo text);
create table admins(user_id uuid primary key references auth.users);
create table reservas(id bigint generated always as identity primary key,
 codigo text not null default upper(substr(md5(gen_random_uuid()::text),1,6)),
 data date not null, hora time not null, pessoas int not null check(pessoas>0),
 nome text not null check(length(nome) between 3 and 100), telefone text not null check(length(telefone) between 10 and 20),
 email text, obs text check(length(obs)<=500), nota_interna text,
 status text not null default 'pendente' check(status in('pendente','confirmada','recusada','cancelada')),
 criada_em timestamptz not null default now());
create unique index sem_duplicada on reservas(telefone,data) where status in('pendente','confirmada');

-- VALORES PROVISÓRIOS: confirmar com o proprietário. 0=domingo; segunda fechado.
insert into config values(1,12,3);
insert into horarios select d,h::time,20 from unnest(array[0,2,3,4,5,6]) d,
 generate_series(timestamp '2000-01-01 11:30', timestamp '2000-01-01 16:00', interval '30 min') h
 where h::time <= case when d in(0,6) then time '16:00' else time '15:00' end;

create function disponibilidade(p_data date, p_pessoas int) returns table(hora time)
language sql security definer set search_path=public as $$
 select h.hora from horarios h, config c
 where h.dow=extract(dow from p_data) and p_pessoas between 1 and c.max_pessoas
 and not exists(select 1 from bloqueios b where b.data=p_data)
 and (p_data+h.hora) at time zone 'America/Sao_Paulo' >= now()+make_interval(hours=>c.antecedencia_horas)
 and h.capacidade - coalesce((select sum(r.pessoas) from reservas r where r.data=p_data and r.hora=h.hora and r.status in('pendente','confirmada')),0) >= p_pessoas
 order by 1 $$;

create function reservar(p_data date,p_hora time,p_pessoas int,p_nome text,p_telefone text,p_email text default '',p_obs text default '') returns text
language plpgsql security definer set search_path=public as $$
declare c text; tel text:=regexp_replace(p_telefone,'\D','','g');
begin
 perform pg_advisory_xact_lock(hashtext(p_data::text||p_hora::text));
 if not exists(select 1 from disponibilidade(p_data,p_pessoas) d where d.hora=p_hora) then
  raise exception 'Este horário não está mais disponível. Escolha outro.'; end if;
 insert into reservas(data,hora,pessoas,nome,telefone,email,obs) values(p_data,p_hora,p_pessoas,trim(p_nome),tel,p_email,p_obs) returning codigo into c;
 return c;
exception when unique_violation then raise exception 'Já existe uma reserva com este telefone nesta data.';
end $$;

alter table config enable row level security; alter table horarios enable row level security;
alter table bloqueios enable row level security; alter table reservas enable row level security;
alter table admins enable row level security;
create function eh_admin() returns boolean language sql security definer set search_path=public as $$ select exists(select 1 from admins where user_id=auth.uid()) $$;
create policy a on config for all using(eh_admin());
create policy a on horarios for all using(eh_admin());
create policy a on bloqueios for all using(eh_admin());
create policy a on reservas for all using(eh_admin());
