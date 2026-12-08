"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Dices, Eye, EyeOff, Link2, Phone, Plus, RotateCcw, Trash2, Users, X } from "lucide-react";
import { supabase, mensagemErro } from "@/lib/supabase";
import { useSessao } from "@/lib/use-sessao";
import { sortear } from "@/lib/sorteio";
import type { Pessoa } from "@/lib/tipos";
import { Cabecalho } from "@/components/cabecalho";
import { Login } from "@/components/login";
import { Aviso, Botao, Campo, Card, Carregando, Input, Select, Selo, Titulo } from "@/components/ui";

type Vinculo = { responsavel_id: number; crianca_id: number };
type Par = { doador_id: number; receptor_id: number };

export default function Admin() {
  const { sessao, pronto } = useSessao();
  const [admin, setAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    if (!sessao) return;
    supabase.rpc("is_admin").then(({ data }) => setAdmin(Boolean(data)));
  }, [sessao]);

  return (
    <main className="flex flex-1 flex-col pb-16">
      <Cabecalho subtitulo="Organização" email={sessao?.user.email} />
      <div className="mx-auto mt-2 w-full max-w-3xl space-y-6 px-4">
        {!pronto ? (
          <Carregando />
        ) : !sessao ? (
          <Login voltarPara="/admin" texto="Área da organização. Entre com o Gmail de administrador." />
        ) : admin === null ? (
          <Carregando />
        ) : !admin ? (
          <Aviso tipo="erro">
            O Gmail <strong>{sessao.user.email}</strong> não é administrador. Saia e entre com o e-mail cadastrado como admin.
          </Aviso>
        ) : (
          <PainelAdmin />
        )}
      </div>
    </main>
  );
}

function PainelAdmin() {
  const [pessoas, setPessoas] = useState<Pessoa[]>([]);
  const [vinculos, setVinculos] = useState<Vinculo[]>([]);
  const [pares, setPares] = useState<Par[]>([]);
  const [carregado, setCarregado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    const [p, v, s] = await Promise.all([
      supabase.from("pessoas").select("id,nome,telefone,email,cadastrada").order("nome"),
      supabase.from("vinculos").select("responsavel_id,crianca_id"),
      supabase.from("sorteio").select("doador_id,receptor_id"),
    ]);
    const e = p.error || v.error || s.error;
    if (e) setErro(mensagemErro(e));
    setPessoas(p.data ?? []);
    setVinculos(v.data ?? []);
    setPares(s.data ?? []);
    setCarregado(true);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    carregar();
  }, [carregar]);

  const nome = useMemo(() => new Map(pessoas.map((p) => [p.id, p.nome])), [pessoas]);
  const sorteado = pares.length > 0;

  const acao = async (fn: () => PromiseLike<{ error: unknown }>) => {
    setErro(null);
    const { error } = await fn();
    if (error) setErro(mensagemErro(error));
    await carregar();
    return !error;
  };

  if (!carregado) return <Carregando />;

  return (
    <>
      {erro && <Aviso tipo="erro">{erro}</Aviso>}
      <Sorteio pessoas={pessoas} vinculos={vinculos} pares={pares} nome={nome} acao={acao} />
      <Cadastro bloqueado={sorteado} acao={acao} />
      <ListaPessoas pessoas={pessoas} vinculos={vinculos} nome={nome} bloqueado={sorteado} acao={acao} />
      <Vinculos pessoas={pessoas} vinculos={vinculos} nome={nome} bloqueado={sorteado} acao={acao} />
    </>
  );
}

type Acao = (fn: () => PromiseLike<{ error: unknown }>) => Promise<boolean>;

function Cadastro({ bloqueado, acao }: { bloqueado: boolean; acao: Acao }) {
  const [nomeNovo, setNomeNovo] = useState("");
  const [telefone, setTelefone] = useState("");
  const [salvando, setSalvando] = useState(false);
  return (
    <Card>
      <Titulo icone={<Plus className="size-6" />}>Cadastrar pessoa</Titulo>
      <form
        className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
        onSubmit={async (e) => {
          e.preventDefault();
          setSalvando(true);
          const ok = await acao(() =>
            supabase.from("pessoas").insert({ nome: nomeNovo.trim(), telefone: telefone.trim() || null })
          );
          setSalvando(false);
          if (ok) {
            setNomeNovo("");
            setTelefone("");
          }
        }}
      >
        <Campo rotulo="Nome">
          <Input required value={nomeNovo} onChange={(e) => setNomeNovo(e.target.value)} placeholder="Nome completo" disabled={bloqueado} />
        </Campo>
        <Campo rotulo="Telefone (opcional)">
          <Input type="tel" value={telefone} onChange={(e) => setTelefone(e.target.value)} placeholder="(00) 00000-0000" disabled={bloqueado} />
        </Campo>
        <Botao type="submit" carregando={salvando} disabled={bloqueado || !nomeNovo.trim()}>
          <Plus className="size-4" /> Adicionar
        </Botao>
      </form>
    </Card>
  );
}

function ListaPessoas({
  pessoas, vinculos, nome, bloqueado, acao,
}: { pessoas: Pessoa[]; vinculos: Vinculo[]; nome: Map<number, string>; bloqueado: boolean; acao: Acao }) {
  const [apagar, setApagar] = useState<number | null>(null);
  const cadastradas = pessoas.filter((p) => p.cadastrada).length;
  return (
    <Card>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <Titulo icone={<Users className="size-6" />}>Pessoas</Titulo>
        <Selo>{cadastradas} de {pessoas.length} participando</Selo>
      </div>
      {pessoas.length === 0 ? (
        <p className="text-sm text-pinho-900/60">Ninguém cadastrado ainda.</p>
      ) : (
        <ul className="divide-y divide-pinho-100">
          {pessoas.map((p) => {
            const responsaveis = vinculos.filter((v) => v.crianca_id === p.id).map((v) => nome.get(v.responsavel_id));
            return (
              <li key={p.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-pinho-900">{p.nome}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-pinho-900/55">
                    {p.cadastrada ? <Selo>Participando</Selo> : <Selo cor="cinza">Aguardando</Selo>}
                    {responsaveis.length > 0 && <Selo cor="ouro">Criança de {responsaveis.join(", ")}</Selo>}
                    {p.telefone && (
                      <span className="inline-flex items-center gap-1"><Phone className="size-3" />{p.telefone}</span>
                    )}
                    {p.email && <span className="truncate">· {p.email}</span>}
                  </div>
                </div>
                {!bloqueado &&
                  (apagar === p.id ? (
                    <div className="flex shrink-0 gap-1">
                      <Botao variante="perigo" className="px-3 py-1.5" onClick={() => acao(() => supabase.from("pessoas").delete().eq("id", p.id)).then(() => setApagar(null))}>
                        Excluir
                      </Botao>
                      <Botao variante="fantasma" className="px-2 py-1.5" onClick={() => setApagar(null)} aria-label="Cancelar">
                        <X className="size-4" />
                      </Botao>
                    </div>
                  ) : (
                    <button onClick={() => setApagar(p.id)} className="shrink-0 rounded-full p-2 text-pinho-900/40 hover:bg-cereja-50 hover:text-cereja-600" aria-label={`Excluir ${p.nome}`}>
                      <Trash2 className="size-4" />
                    </button>
                  ))}
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

function Vinculos({
  pessoas, vinculos, nome, bloqueado, acao,
}: { pessoas: Pessoa[]; vinculos: Vinculo[]; nome: Map<number, string>; bloqueado: boolean; acao: Acao }) {
  const [resp, setResp] = useState("");
  const [crianca, setCrianca] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  const vincular = async () => {
    setMsg(null);
    const r = Number(resp), c = Number(crianca);
    if (!r || !c) return setMsg("Escolha o responsável e a criança.");
    if (r === c) return setMsg("Escolha pessoas diferentes.");
    if (vinculos.some((v) => (v.responsavel_id === r && v.crianca_id === c) || (v.responsavel_id === c && v.crianca_id === r)))
      return setMsg("Essas pessoas já estão vinculadas.");
    if (await acao(() => supabase.from("vinculos").insert({ responsavel_id: r, crianca_id: c }))) setCrianca("");
  };

  return (
    <Card>
      <Titulo icone={<Link2 className="size-6" />}>Vincular criança a responsável</Titulo>
      <p className="mb-4 text-sm text-pinho-900/60">
        As duas pessoas precisam estar cadastradas. O responsável preenche os dados da criança, e os dois nunca se tiram no sorteio.
      </p>
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <Campo rotulo="Responsável">
          <Select value={resp} onChange={(e) => setResp(e.target.value)} disabled={bloqueado}>
            <option value="">Escolha…</option>
            {pessoas.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
          </Select>
        </Campo>
        <Campo rotulo="Criança">
          <Select value={crianca} onChange={(e) => setCrianca(e.target.value)} disabled={bloqueado}>
            <option value="">Escolha…</option>
            {pessoas.filter((p) => String(p.id) !== resp).map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
          </Select>
        </Campo>
        <Botao variante="secundario" onClick={vincular} disabled={bloqueado}>
          <Link2 className="size-4" /> Vincular
        </Botao>
      </div>
      {msg && <div className="mt-3"><Aviso tipo="erro">{msg}</Aviso></div>}
      {vinculos.length > 0 && (
        <ul className="mt-5 flex flex-wrap gap-2">
          {vinculos.map((v) => (
            <li key={`${v.responsavel_id}-${v.crianca_id}`} className="inline-flex items-center gap-2 rounded-full bg-ouro-100 py-1.5 pr-1.5 pl-3 text-sm text-ouro-600">
              <span><strong>{nome.get(v.responsavel_id)}</strong> → {nome.get(v.crianca_id)}</span>
              {!bloqueado && (
                <button
                  className="rounded-full p-1 hover:bg-white/70"
                  aria-label="Remover vínculo"
                  onClick={() => acao(() => supabase.from("vinculos").delete().match(v))}
                >
                  <X className="size-3.5" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function Sorteio({
  pessoas, vinculos, pares, nome, acao,
}: { pessoas: Pessoa[]; vinculos: Vinculo[]; pares: Par[]; nome: Map<number, string>; acao: Acao }) {
  const [confirmar, setConfirmar] = useState<"desfazer" | null>(null);
  const [previa, setPrevia] = useState<Par[] | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [ver, setVer] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const participantes = pessoas.filter((p) => p.cadastrada);
  const sorteado = pares.length > 0;

  // Gera um resultado só na tela. Nada é salvo até clicar em OK.
  const gerar = () => {
    setErro(null);
    try {
      setPrevia(sortear(participantes.map((p) => p.id), vinculos));
    } catch (e) {
      setPrevia(null);
      setErro(mensagemErro(e));
    }
  };

  const salvar = async () => {
    if (!previa) return;
    setSalvando(true);
    const ok = await acao(() => supabase.rpc("gravar_sorteio", { p_pares: previa }));
    setSalvando(false);
    if (ok) setPrevia(null);
  };

  return (
    <section className="subir overflow-hidden rounded-3xl bg-gradient-to-br from-pinho-600 to-pinho-900 p-6 text-white shadow-xl shadow-pinho-900/25 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 font-display text-2xl font-semibold">
            <Dices className="size-7" /> {sorteado ? "Sorteio realizado! 🎉" : previa ? "Prévia do sorteio" : "Sorteio"}
          </h2>
          <p className="mt-1 text-sm text-white/75">
            {sorteado
              ? `${pares.length} pessoas sorteadas. Os dados estão travados e cada um já vê seu amigo secreto.`
              : previa
                ? "Ainda não foi salvo. Clique em OK para confirmar ou sorteie de novo."
                : `${participantes.length} pessoas participando. Só entra quem preencheu os dados.`}
          </p>
        </div>
        {!sorteado && (
          <Botao variante="secundario" className="px-7 py-3 text-base" disabled={participantes.length < 3 || salvando} onClick={gerar}>
            <Dices className="size-5" /> {previa ? "Sortear de novo" : "Sortear"}
          </Botao>
        )}
      </div>

      {erro && <p className="mt-4 rounded-2xl bg-cereja-500/90 px-4 py-3 text-sm">{erro}</p>}

      {!sorteado && previa && (
        <div className="mt-5 space-y-4">
          <ul key={previa.map((p) => p.receptor_id).join("-")} className="revelar grid gap-2 rounded-2xl bg-white/10 p-4 text-sm sm:grid-cols-2">
            {previa.map((p) => (
              <li key={p.doador_id} className="rounded-xl bg-white/5 px-3 py-2">
                <strong>{nome.get(p.doador_id)}</strong> <span className="text-white/60">tira</span> {nome.get(p.receptor_id)}
              </li>
            ))}
          </ul>
          <p className="rounded-2xl bg-white/10 px-4 py-3 text-sm">
            Ao clicar em OK o sorteio é salvo, ninguém poderá mais alterar os dados e cada pessoa passa a ver seu amigo secreto.
            Quem ainda não preencheu fica de fora.
          </p>
          <div className="flex flex-wrap gap-2">
            <Botao variante="claro" className="px-8" carregando={salvando} onClick={salvar}>
              OK, confirmar
            </Botao>
            <Botao variante="fantasma" className="text-white hover:bg-white/10" disabled={salvando} onClick={() => setPrevia(null)}>
              Cancelar
            </Botao>
          </div>
        </div>
      )}

      {sorteado && (
        <div className="mt-5 space-y-3">
          <div className="flex flex-wrap gap-2">
            <Botao variante="fantasma" className="bg-white/10 text-white hover:bg-white/20" onClick={() => setVer(!ver)}>
              {ver ? <EyeOff className="size-4" /> : <Eye className="size-4" />} {ver ? "Esconder resultado" : "Ver resultado (spoiler!)"}
            </Botao>
            {confirmar === "desfazer" ? (
              <>
                <Botao variante="perigo" onClick={() => acao(() => supabase.rpc("desfazer_sorteio")).then(() => setConfirmar(null))}>
                  Sim, desfazer
                </Botao>
                <Botao variante="fantasma" className="text-white hover:bg-white/10" onClick={() => setConfirmar(null)}>Cancelar</Botao>
              </>
            ) : (
              <Botao variante="fantasma" className="text-white/80 hover:bg-white/10" onClick={() => setConfirmar("desfazer")}>
                <RotateCcw className="size-4" /> Desfazer sorteio
              </Botao>
            )}
          </div>
          {confirmar === "desfazer" && (
            <p className="rounded-2xl bg-white/10 px-4 py-3 text-sm">Isso apaga o resultado e libera a edição de novo. Quem já viu o amigo vai ver outro no próximo sorteio.</p>
          )}
          {ver && (
            <ul className="grid gap-2 rounded-2xl bg-white/10 p-4 text-sm sm:grid-cols-2">
              {pares.map((p) => (
                <li key={p.doador_id}>
                  <strong>{nome.get(p.doador_id)}</strong> → {nome.get(p.receptor_id)}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
