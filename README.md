# Amigo Secreto

Sistema de amigo secreto para um grupo de amigos.

- `/` — participantes: login com Google, escolher o nome, preencher dados (e das crianças vinculadas), ver o amigo sorteado.
- `/admin` — organização: cadastrar pessoas, vincular crianças a responsáveis e fazer o sorteio.

Tecnologia: Next.js + Tailwind (Vercel) e Supabase (Postgres + login Google + RLS).
O banco fica em `supabase/schema.sql`.

👉 Passo a passo completo de configuração: **[GUIA.md](./GUIA.md)**
