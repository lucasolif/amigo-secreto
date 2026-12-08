-- =====================================================================
-- Amigo Secreto — esquema do banco (Supabase / Postgres)
-- Rode este arquivo inteiro no SQL Editor do Supabase, uma única vez.
-- No final, troque o e-mail em "admins" pelo seu Gmail.
-- =====================================================================

-- ---------- Tabelas ----------

create table if not exists public.admins (
  email text primary key
);

create table if not exists public.pessoas (
  id              bigint generated always as identity primary key,
  nome            text not null check (length(trim(nome)) > 0),
  telefone        text,
  email           text unique,                 -- Gmail de quem se identificou com este nome
  cadastrada      boolean not null default false,
  lista_desejos   text,
  faixa_etaria    text check (faixa_etaria in ('crianca','adolescente','adulto','idoso')),
  tamanho_roupa   text,
  tamanho_calcado integer check (tamanho_calcado between 10 and 60),
  nao_quer        text,
  pedido_oracao   text,
  criado_em       timestamptz not null default now(),
  atualizado_em   timestamptz not null default now()
);

create table if not exists public.vinculos (
  responsavel_id bigint not null references public.pessoas(id) on delete cascade,
  crianca_id     bigint not null references public.pessoas(id) on delete cascade,
  primary key (responsavel_id, crianca_id),
  check (responsavel_id <> crianca_id)
);

create table if not exists public.sorteio (
  doador_id   bigint primary key references public.pessoas(id) on delete cascade,
  receptor_id bigint not null references public.pessoas(id) on delete cascade,
  criado_em   timestamptz not null default now(),
  check (doador_id <> receptor_id)
);

-- ---------- Funções auxiliares ----------

create or replace function public.meu_email() returns text
language sql stable as $$
  select lower(coalesce(auth.jwt() ->> 'email', ''))
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where lower(email) = public.meu_email())
$$;

create or replace function public.sorteio_realizado() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from sorteio)
$$;

-- ---------- Segurança (RLS) ----------
-- Só o admin acessa as tabelas diretamente. Participantes usam as funções abaixo.

alter table public.admins   enable row level security;
alter table public.pessoas  enable row level security;
alter table public.vinculos enable row level security;
alter table public.sorteio  enable row level security;

drop policy if exists admin_tudo on public.pessoas;
create policy admin_tudo on public.pessoas  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists admin_tudo on public.vinculos;
create policy admin_tudo on public.vinculos for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists admin_tudo on public.sorteio;
create policy admin_tudo on public.sorteio  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists admin_le on public.admins;
create policy admin_le on public.admins for select to authenticated using (public.is_admin());

-- ---------- Funções do participante ----------

-- Nomes que ainda podem ser escolhidos (sem dono e que não são crianças vinculadas)
create or replace function public.nomes_disponiveis()
returns table (id bigint, nome text)
language sql stable security definer set search_path = public as $$
  select p.id, p.nome
  from pessoas p
  where p.email is null
    and not exists (select 1 from vinculos v where v.crianca_id = p.id)
    and public.meu_email() <> ''
  order by p.nome
$$;

-- "Esse nome sou eu": liga o Gmail logado à pessoa escolhida
create or replace function public.escolher_nome(p_id bigint)
returns void
language plpgsql security definer set search_path = public as $$
declare v_email text := public.meu_email();
begin
  if v_email = '' then raise exception 'Faça login primeiro.'; end if;
  if public.sorteio_realizado() then raise exception 'O sorteio já foi realizado.'; end if;
  if exists (select 1 from pessoas where email = v_email) then
    raise exception 'Este Gmail já está ligado a um nome.';
  end if;
  if exists (select 1 from vinculos where crianca_id = p_id) then
    raise exception 'Este nome é de uma criança e é preenchido pelo responsável.';
  end if;
  update pessoas set email = v_email, atualizado_em = now()
   where id = p_id and email is null;
  if not found then raise exception 'Este nome já foi escolhido por outra pessoa.'; end if;
end $$;

-- Ficha completa de uma pessoa, em JSON
create or replace function public.ficha(p_id bigint)
returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'id', p.id, 'nome', p.nome, 'cadastrada', p.cadastrada,
    'lista_desejos', p.lista_desejos, 'faixa_etaria', p.faixa_etaria,
    'tamanho_roupa', p.tamanho_roupa, 'tamanho_calcado', p.tamanho_calcado,
    'nao_quer', p.nao_quer, 'pedido_oracao', p.pedido_oracao,
    'e_crianca', exists (select 1 from vinculos v where v.crianca_id = p.id),
    'responsaveis', coalesce((select jsonb_agg(r.nome order by r.nome)
                                from vinculos v join pessoas r on r.id = v.responsavel_id
                               where v.crianca_id = p.id), '[]'::jsonb)
  )
  from pessoas p where p.id = p_id
$$;
revoke execute on function public.ficha(bigint) from public, anon, authenticated;

-- Tudo que a tela do participante precisa, numa chamada só
create or replace function public.meus_dados()
returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  v_me pessoas%rowtype;
  v_criancas jsonb;
begin
  select * into v_me from pessoas where email = public.meu_email();
  if not found then
    return jsonb_build_object('eu', null, 'sorteio_realizado', public.sorteio_realizado());
  end if;

  select coalesce(jsonb_agg(
           public.ficha(c.id) || jsonb_build_object(
             'amigo', (select public.ficha(s.receptor_id) from sorteio s where s.doador_id = c.id))
           order by c.nome), '[]'::jsonb)
    into v_criancas
    from vinculos v join pessoas c on c.id = v.crianca_id
   where v.responsavel_id = v_me.id;

  return jsonb_build_object(
    'eu', public.ficha(v_me.id),
    'amigo', (select public.ficha(s.receptor_id) from sorteio s where s.doador_id = v_me.id),
    'criancas', v_criancas,
    'sorteio_realizado', public.sorteio_realizado()
  );
end $$;

create or replace function public.salvar_meus_dados(
  p_lista_desejos text, p_faixa_etaria text, p_tamanho_roupa text,
  p_tamanho_calcado integer, p_nao_quer text, p_pedido_oracao text)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if public.sorteio_realizado() then
    raise exception 'O sorteio já foi realizado. Não é mais possível alterar.';
  end if;
  if coalesce(trim(p_lista_desejos), '') = '' then raise exception 'Preencha a lista de desejos.'; end if;
  if p_faixa_etaria is null then raise exception 'Escolha a faixa de idade.'; end if;
  update pessoas set
    lista_desejos = p_lista_desejos, faixa_etaria = p_faixa_etaria,
    tamanho_roupa = nullif(trim(p_tamanho_roupa), ''), tamanho_calcado = p_tamanho_calcado,
    nao_quer = nullif(trim(p_nao_quer), ''), pedido_oracao = nullif(trim(p_pedido_oracao), ''),
    cadastrada = true, atualizado_em = now()
  where email = public.meu_email();
  if not found then raise exception 'Escolha seu nome primeiro.'; end if;
end $$;

create or replace function public.salvar_crianca(
  p_crianca_id bigint, p_lista_desejos text, p_tamanho_roupa text,
  p_tamanho_calcado integer, p_nao_quer text)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if public.sorteio_realizado() then
    raise exception 'O sorteio já foi realizado. Não é mais possível alterar.';
  end if;
  if not exists (
    select 1 from vinculos v join pessoas r on r.id = v.responsavel_id
     where v.crianca_id = p_crianca_id and r.email = public.meu_email()
  ) then
    raise exception 'Esta criança não está vinculada a você.';
  end if;
  if coalesce(trim(p_lista_desejos), '') = '' then raise exception 'Preencha a lista de desejos da criança.'; end if;
  update pessoas set
    lista_desejos = p_lista_desejos, faixa_etaria = coalesce(faixa_etaria, 'crianca'),
    tamanho_roupa = nullif(trim(p_tamanho_roupa), ''), tamanho_calcado = p_tamanho_calcado,
    nao_quer = nullif(trim(p_nao_quer), ''), cadastrada = true, atualizado_em = now()
  where id = p_crianca_id;
end $$;

-- ---------- Funções do admin ----------

-- Grava o resultado do sorteio (calculado na tela) de uma vez só
create or replace function public.gravar_sorteio(p_pares jsonb)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Apenas o administrador pode sortear.'; end if;
  if public.sorteio_realizado() then raise exception 'O sorteio já foi realizado.'; end if;
  insert into sorteio (doador_id, receptor_id)
  select (x ->> 'doador_id')::bigint, (x ->> 'receptor_id')::bigint
    from jsonb_array_elements(p_pares) x;
  if exists (
    select 1 from sorteio s join vinculos v
      on (v.responsavel_id = s.doador_id and v.crianca_id = s.receptor_id)
      or (v.crianca_id = s.doador_id and v.responsavel_id = s.receptor_id)
  ) then
    raise exception 'Sorteio inválido: responsável e criança se tiraram.';
  end if;
end $$;

create or replace function public.desfazer_sorteio()
returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Apenas o administrador.'; end if;
  delete from sorteio where true;
end $$;

-- Permissões: só usuários logados chamam as funções
revoke execute on all functions in schema public from public, anon;
grant execute on function
  public.meu_email(), public.is_admin(), public.sorteio_realizado(), public.nomes_disponiveis(),
  public.escolher_nome(bigint), public.meus_dados(),
  public.salvar_meus_dados(text, text, text, integer, text, text),
  public.salvar_crianca(bigint, text, text, integer, text),
  public.gravar_sorteio(jsonb), public.desfazer_sorteio()
to authenticated;

-- ---------- Seu e-mail de administrador ----------
-- TROQUE pelo seu Gmail (pode adicionar mais de um).
insert into public.admins (email) values ('seu.email@gmail.com')
on conflict do nothing;
