"use client";

import { useCallback, useEffect, useState } from "react";
import { Baby, CheckCircle2, Lock, UserRound } from "lucide-react";
import { supabase, mensagemErro } from "@/lib/supabase";
import { useSessao } from "@/lib/use-sessao";
import type { MeusDados } from "@/lib/tipos";
import { Cabecalho, FaixaValor } from "@/components/cabecalho";
import { Login } from "@/components/login";
import { Aviso, Botao, Card, Carregando, Selo, Titulo } from "@/components/ui";
import { FichaAmigo } from "@/components/ficha-amigo";
import { FormularioCrianca, FormularioPessoa } from "@/components/formularios";

export default function Participante() {
  const { sessao, pronto } = useSessao();
  const [dados, setDados] = useState<MeusDados | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    const { data, error } = await supabase.rpc("meus_dados");
    if (error) setErro(mensagemErro(error));
    else setDados(data as MeusDados);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (sessao) carregar();
  }, [sessao, carregar]);

  return (
    <main className="flex flex-1 flex-col pb-16">
      <Cabecalho subtitulo="Natal entre amigos" email={sessao?.user.email} />
      <FaixaValor />
      <div className="mx-auto mt-6 w-full max-w-3xl space-y-6 px-4">
        {!pronto ? (
          <Carregando />
        ) : !sessao ? (
          <Login voltarPara="/" texto="Entre com sua conta Google para participar do amigo secreto." />
        ) : erro ? (
          <Aviso tipo="erro">{erro}</Aviso>
        ) : !dados ? (
          <Carregando />
        ) : !dados.eu ? (
          dados.sorteio_realizado ? (
            <Card className="text-center">
              <div className="mb-3 text-5xl">⛄</div>
              <p className="text-pinho-900/70">O sorteio já foi realizado e não encontramos sua participação com este Gmail.</p>
            </Card>
          ) : (
            <EscolherNome aoEscolher={carregar} />
          )
        ) : (
          <Painel dados={dados} recarregar={carregar} />
        )}
      </div>
    </main>
  );
}

function EscolherNome({ aoEscolher }: { aoEscolher: () => void }) {
  const [nomes, setNomes] = useState<{ id: number; nome: string }[] | null>(null);
  const [escolhido, setEscolhido] = useState<number | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [busca, setBusca] = useState("");

  useEffect(() => {
    supabase.rpc("nomes_disponiveis").then(({ data, error }) => {
      if (error) setErro(mensagemErro(error));
      else setNomes(data ?? []);
    });
  }, []);

  const filtrados = (nomes ?? []).filter((n) =>
    n.nome.toLocaleLowerCase("pt-BR").includes(busca.toLocaleLowerCase("pt-BR"))
  );

  return (
    <Card>
      <Titulo icone={<UserRound className="size-6" />}>Quem é você?</Titulo>
      <p className="mb-4 text-sm text-pinho-900/65">Escolha o seu nome na lista. Depois de confirmar, ele fica ligado ao seu Gmail.</p>
      {nomes === null && !erro ? (
        <Carregando />
      ) : nomes && nomes.length === 0 ? (
        <Aviso>Nenhum nome disponível. Fale com quem está organizando.</Aviso>
      ) : (
        <>
          {(nomes?.length ?? 0) > 8 && (
            <input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar nome…"
              className="mb-3 w-full rounded-2xl border border-pinho-100 bg-white px-4 py-2.5 outline-none focus:border-pinho-500 focus:ring-4 focus:ring-pinho-100"
            />
          )}
          <div className="grid max-h-96 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
            {filtrados.map((n) => (
              <button
                key={n.id}
                onClick={() => setEscolhido(n.id)}
                className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-left font-semibold transition ${
                  escolhido === n.id
                    ? "border-pinho-500 bg-pinho-50 text-pinho-700 ring-4 ring-pinho-100"
                    : "border-pinho-100 bg-white text-pinho-900 hover:border-pinho-200 hover:bg-pinho-50/50"
                }`}
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-cereja-50 font-display text-cereja-600">
                  {n.nome.charAt(0).toUpperCase()}
                </span>
                {n.nome}
              </button>
            ))}
          </div>
        </>
      )}
      {erro && <div className="mt-4"><Aviso tipo="erro">{erro}</Aviso></div>}
      <Botao
        className="mt-5 w-full sm:w-auto"
        disabled={escolhido === null}
        carregando={salvando}
        onClick={async () => {
          setSalvando(true);
          setErro(null);
          const { error } = await supabase.rpc("escolher_nome", { p_id: escolhido });
          setSalvando(false);
          if (error) setErro(mensagemErro(error));
          else aoEscolher();
        }}
      >
        <CheckCircle2 className="size-4" /> Sou eu!
      </Botao>
    </Card>
  );
}

function Painel({ dados, recarregar }: { dados: MeusDados; recarregar: () => void }) {
  const eu = dados.eu!;
  const criancas = dados.criancas ?? [];
  const sorteado = dados.sorteio_realizado;

  return (
    <>
      <div className="subir">
        <p className="font-display text-2xl text-pinho-700">Olá, {eu.nome.split(" ")[0]}! 👋</p>
      </div>

      {sorteado ? (
        <>
          {eu.cadastrada && dados.amigo ? (
            <FichaAmigo amigo={dados.amigo} titulo="Seu amigo secreto é…" />
          ) : (
            <Aviso>O sorteio já foi realizado, mas você não completou sua inscrição a tempo.</Aviso>
          )}
          {criancas.map((c) =>
            c.amigo ? <FichaAmigo key={c.id} amigo={c.amigo} titulo={`Amigo secreto de ${c.nome}`} /> : null
          )}
          <Aviso>
            <span className="flex items-center gap-2"><Lock className="size-4" /> O sorteio foi realizado. Os dados abaixo não podem mais ser alterados.</span>
          </Aviso>
        </>
      ) : eu.cadastrada ? (
        <Aviso tipo="ok">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="size-4 shrink-0" /> Você já está participando! Pode revisar e alterar seus dados até o sorteio.
          </span>
        </Aviso>
      ) : null}

      <Card>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <Titulo>Seus dados</Titulo>
          {eu.cadastrada ? <Selo>Participando</Selo> : <Selo cor="cereja">Falta preencher</Selo>}
        </div>
        <FormularioPessoa ficha={eu} bloqueado={sorteado} aoSalvar={recarregar} />
      </Card>

      {criancas.map((c) => (
        <Card key={c.id}>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <Titulo icone={<Baby className="size-6 text-cereja-500" />}>{c.nome}</Titulo>
            {c.cadastrada ? <Selo>Participando</Selo> : <Selo cor="cereja">Falta preencher</Selo>}
          </div>
          <FormularioCrianca ficha={c} bloqueado={sorteado} aoSalvar={recarregar} />
        </Card>
      ))}
    </>
  );
}
