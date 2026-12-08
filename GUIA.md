# 🎁 Amigo Secreto — Guia de configuração

Tempo estimado: uns 20 minutos. Tudo é gratuito.

Você vai usar três serviços:
- **Supabase**: banco de dados e login com Google
- **Google Cloud**: autoriza o "Entrar com Google"
- **Vercel**: hospeda o site

---

## 1. Criar o banco no Supabase

1. Entre em https://supabase.com e crie uma conta (pode usar o próprio GitHub ou Google).
2. Clique em **New project**. Dê um nome (ex.: `amigo-secreto`), crie uma senha para o banco (guarde, mas não vai precisar dela aqui) e escolha a região **South America (São Paulo)**.
3. Espere o projeto ficar pronto (1 a 2 minutos).
4. No menu da esquerda, abra **SQL Editor** → **New query**.
5. Abra o arquivo `supabase/schema.sql` deste projeto, copie **tudo** e cole no editor.
6. **Na última linha**, troque `seu.email@gmail.com` pelo **seu Gmail** (é ele que vai abrir a página de administração).
7. Clique em **Run**. Deve aparecer "Success. No rows returned".
8. Vá em **Project Settings** (engrenagem) → **API** (ou **Data API / API Keys**) e anote:
   - **Project URL** (ex.: `https://abcdefgh.supabase.co`)
   - **anon public key** (ou **publishable key**)

> Quer adicionar outro administrador depois? No SQL Editor rode:
> `insert into admins (email) values ('outro@gmail.com');`

---

## 2. Criar o login do Google (Google Cloud)

1. Entre em https://console.cloud.google.com e crie um projeto novo (ex.: `amigo-secreto`).
2. No menu, procure **Google Auth Platform** (ou **APIs e serviços → Tela de consentimento OAuth**).
3. Clique em **Começar / Get started**:
   - Nome do app: `Amigo Secreto`
   - E-mail de suporte: o seu
   - Público: **Externo (External)**
   - E-mail de contato: o seu → Concluir.
4. Em **Público (Audience)**, clique em **Publicar app (Publish app)**.
   Assim qualquer pessoa com Gmail consegue entrar. (Se ficar em "Teste", só entram os e-mails que você adicionar em "Usuários de teste".)
   Como o app só pede nome e e-mail, o Google não exige verificação.
5. Em **Clientes (Clients)** → **Criar cliente**:
   - Tipo: **Aplicativo da Web**
   - **URIs de redirecionamento autorizados**: adicione
     `https://SEU-PROJETO.supabase.co/auth/v1/callback`
     (use a Project URL do passo 1.8 e acrescente `/auth/v1/callback`)
   - Clique em **Criar**.
6. Copie o **ID do cliente** e a **Chave secreta do cliente**.

## 3. Ligar o Google no Supabase

1. No Supabase: **Authentication** → **Sign In / Providers** → **Google**.
2. Ative, cole o **Client ID** e o **Client Secret** do passo anterior e salve.

---

## 4. Publicar na Vercel

### Opção A — pelo GitHub (recomendado)
1. Crie um repositório no GitHub e envie esta pasta para ele.
2. Em https://vercel.com, clique em **Add New → Project**, escolha o repositório.
3. Antes de clicar em Deploy, abra **Environment Variables** e cadastre:
   | Nome | Valor |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | Project URL do Supabase |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon / publishable key do Supabase |
4. Clique em **Deploy**. No fim você terá um endereço como `https://amigo-secreto-xyz.vercel.app`.

### Opção B — sem GitHub, direto do computador
Com o Node.js instalado, dentro da pasta do projeto:
```bash
npm install
npx vercel            # faz login e cria o projeto
npx vercel env add NEXT_PUBLIC_SUPABASE_URL
npx vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
npx vercel --prod
```

## 5. Avisar o Supabase do endereço do site

No Supabase: **Authentication** → **URL Configuration**:
- **Site URL**: `https://amigo-secreto-xyz.vercel.app` (o seu endereço da Vercel)
- **Redirect URLs** → Add URL:
  - `https://amigo-secreto-xyz.vercel.app/**`
  - `http://localhost:3000/**` (só se for testar no seu computador)

Pronto! 🎄

---

## Como usar

### Você (organizador) — `https://seu-site.vercel.app/admin`
1. Entre com o Gmail que você colocou no SQL.
2. **Cadastrar pessoa**: nome e telefone (opcional). Cadastre também as crianças.
3. **Vincular**: escolha o responsável e a criança. Os dois nunca se tiram no sorteio, e o responsável preenche os dados da criança.
4. Envie o link principal (`https://seu-site.vercel.app`) para o grupo.
5. Acompanhe quem já está "Participando". Quando todos tiverem preenchido, clique em **Sortear** → **Confirmar sorteio**.
6. Se precisar, dá para **Desfazer sorteio** (libera a edição de novo). O botão "Ver resultado" mostra quem tirou quem — cuidado com o spoiler se você também participa!

### Participantes — `https://seu-site.vercel.app`
1. Entram com o Google e escolhem o próprio nome na lista (cada nome só pode ser escolhido uma vez).
2. Preenchem lista de desejos, faixa de idade, roupa, calçado, o que não querem e o pedido de oração.
3. Se tiverem crianças vinculadas, preenchem também os dados delas.
4. Podem voltar e alterar até o sorteio. Depois do sorteio, os dados ficam travados e aparece o amigo secreto (e o de cada criança).

### Regras do sorteio
- Só entra quem completou o formulário ("Participando").
- É feito em ciclo (A → B → C → … → A): cada pessoa dá e recebe **exatamente um** presente, com número par ou ímpar de pessoas, e ninguém tira a si mesmo.
- Responsável e criança vinculados nunca se tiram.
- Precisa de pelo menos 3 pessoas.

---

## Dicas e problemas comuns

- **"Entrar com Google" dá erro `redirect_uri_mismatch`**: confira o URI do passo 2.5 (tem que ser exatamente `https://SEU-PROJETO.supabase.co/auth/v1/callback`).
- **Depois do login volta para o endereço errado (ex.: localhost)**: confira o passo 5.
- **"Não é administrador"**: o Gmail usado não está na tabela `admins`. Veja a dica do passo 1.
- **Alguém escolheu o nome errado**: no SQL Editor do Supabase rode
  `update pessoas set email = null where nome = 'Nome Errado';` e a pessoa escolhe de novo.
- **Projeto do Supabase "pausado"**: no plano grátis, o projeto pausa depois de 7 dias sem uso. É só entrar no painel do Supabase e clicar em **Restore**.

## Rodar no seu computador (opcional)
```bash
cp .env.example .env.local   # preencha com os dados do Supabase
npm install
npm run dev                  # abre em http://localhost:3000
```
