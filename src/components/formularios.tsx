"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import type { Ficha } from "@/lib/tipos";
import { FAIXAS } from "@/lib/tipos";
import { supabase, mensagemErro } from "@/lib/supabase";
import { Aviso, Botao, Campo, Input, Select, Textarea } from "./ui";

const numero = (v: string) => v.replace(/\D/g, "").slice(0, 2);

function useEnvio() {
  const [salvando, setSalvando] = useState(false);
  const [msg, setMsg] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);
  const enviar = async (fn: () => PromiseLike<{ error: unknown }>, sucesso: string, depois: () => void) => {
    setSalvando(true);
    setMsg(null);
    const { error } = await fn();
    setSalvando(false);
    if (error) setMsg({ tipo: "erro", texto: mensagemErro(error) });
    else {
      setMsg({ tipo: "ok", texto: sucesso });
      depois();
    }
  };
  return { salvando, msg, enviar };
}

export function FormularioPessoa({ ficha, bloqueado, aoSalvar }: { ficha: Ficha; bloqueado: boolean; aoSalvar: () => void }) {
  const [f, setF] = useState({
    lista_desejos: ficha.lista_desejos ?? "",
    faixa_etaria: ficha.faixa_etaria ?? "",
    tamanho_roupa: ficha.tamanho_roupa ?? "",
    tamanho_calcado: ficha.tamanho_calcado?.toString() ?? "",
    nao_quer: ficha.nao_quer ?? "",
    pedido_oracao: ficha.pedido_oracao ?? "",
  });
  const { salvando, msg, enviar } = useEnvio();
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) =>
    setF({ ...f, [k]: k === "tamanho_calcado" ? numero(e.target.value) : e.target.value });

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        enviar(
          () =>
            supabase.rpc("salvar_meus_dados", {
              p_lista_desejos: f.lista_desejos,
              p_faixa_etaria: f.faixa_etaria || null,
              p_tamanho_roupa: f.tamanho_roupa,
              p_tamanho_calcado: f.tamanho_calcado ? Number(f.tamanho_calcado) : null,
              p_nao_quer: f.nao_quer,
              p_pedido_oracao: f.pedido_oracao,
            }),
          ficha.cadastrada ? "Alterações salvas!" : "Pronto! Você está participando. 🎉",
          aoSalvar
        );
      }}
    >
      <fieldset disabled={bloqueado} className="space-y-4">
        <Campo rotulo="Lista de desejos 🎁" dica="Escreva à vontade: ideias, links, cores, marcas…">
          <Textarea required value={f.lista_desejos} onChange={set("lista_desejos")} placeholder="O que você gostaria de ganhar?" rows={5} />
        </Campo>
        <Campo rotulo="Faixa de idade">
          <Select required value={f.faixa_etaria} onChange={set("faixa_etaria")}>
            <option value="" disabled>Escolha…</option>
            {FAIXAS.map((x) => (
              <option key={x.valor} value={x.valor}>{x.rotulo}</option>
            ))}
          </Select>
        </Campo>
        <div className="grid grid-cols-2 gap-3">
          <Campo rotulo="Tamanho de roupa">
            <Input value={f.tamanho_roupa} onChange={set("tamanho_roupa")} placeholder="Ex.: M, 42" />
          </Campo>
          <Campo rotulo="Tamanho de calçado">
            <Input inputMode="numeric" pattern="[0-9]*" value={f.tamanho_calcado} onChange={set("tamanho_calcado")} placeholder="Ex.: 38" />
          </Campo>
        </div>
        <Campo rotulo="O que você não gostaria de receber">
          <Textarea value={f.nao_quer} onChange={set("nao_quer")} placeholder="Ex.: perfume, chocolate…" rows={3} />
        </Campo>
        <Campo rotulo="Pedido de oração 🙏">
          <Textarea value={f.pedido_oracao} onChange={set("pedido_oracao")} placeholder="Seu amigo secreto vai orar por você." rows={3} />
        </Campo>
      </fieldset>
      {msg && <Aviso tipo={msg.tipo}>{msg.texto}</Aviso>}
      {!bloqueado && (
        <Botao type="submit" carregando={salvando} className="w-full sm:w-auto">
          <Save className="size-4" /> {ficha.cadastrada ? "Salvar alterações" : "Quero participar!"}
        </Botao>
      )}
    </form>
  );
}

export function FormularioCrianca({ ficha, bloqueado, aoSalvar }: { ficha: Ficha; bloqueado: boolean; aoSalvar: () => void }) {
  const [f, setF] = useState({
    lista_desejos: ficha.lista_desejos ?? "",
    tamanho_roupa: ficha.tamanho_roupa ?? "",
    tamanho_calcado: ficha.tamanho_calcado?.toString() ?? "",
    nao_quer: ficha.nao_quer ?? "",
  });
  const { salvando, msg, enviar } = useEnvio();
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) =>
    setF({ ...f, [k]: k === "tamanho_calcado" ? numero(e.target.value) : e.target.value });

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        enviar(
          () =>
            supabase.rpc("salvar_crianca", {
              p_crianca_id: ficha.id,
              p_lista_desejos: f.lista_desejos,
              p_tamanho_roupa: f.tamanho_roupa,
              p_tamanho_calcado: f.tamanho_calcado ? Number(f.tamanho_calcado) : null,
              p_nao_quer: f.nao_quer,
            }),
          ficha.cadastrada ? "Alterações salvas!" : `${ficha.nome} está participando! 🎉`,
          aoSalvar
        );
      }}
    >
      <fieldset disabled={bloqueado} className="space-y-4">
        <Campo rotulo={`O que ${ficha.nome} quer ganhar 🎁`}>
          <Textarea required value={f.lista_desejos} onChange={set("lista_desejos")} placeholder="Brinquedos, personagens favoritos, cores…" />
        </Campo>
        <div className="grid grid-cols-2 gap-3">
          <Campo rotulo="Tamanho de roupa">
            <Input value={f.tamanho_roupa} onChange={set("tamanho_roupa")} placeholder="Ex.: 8" />
          </Campo>
          <Campo rotulo="Tamanho de calçado">
            <Input inputMode="numeric" pattern="[0-9]*" value={f.tamanho_calcado} onChange={set("tamanho_calcado")} placeholder="Ex.: 30" />
          </Campo>
        </div>
        <Campo rotulo="O que não gostaria de receber">
          <Textarea value={f.nao_quer} onChange={set("nao_quer")} rows={3} />
        </Campo>
      </fieldset>
      {msg && <Aviso tipo={msg.tipo}>{msg.texto}</Aviso>}
      {!bloqueado && (
        <Botao type="submit" variante="secundario" carregando={salvando} className="w-full sm:w-auto">
          <Save className="size-4" /> {ficha.cadastrada ? "Salvar alterações" : `Inscrever ${ficha.nome}`}
        </Botao>
      )}
    </form>
  );
}
