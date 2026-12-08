"use client";

import { useState } from "react";
import { Heart, Shirt, Footprints, Ban, Sparkles, HandHeart } from "lucide-react";
import type { Ficha } from "@/lib/tipos";
import { rotuloFaixa } from "@/lib/tipos";
import { Selo } from "./ui";

function Item({ icone, rotulo, valor }: { icone: React.ReactNode; rotulo: string; valor?: string | number | null }) {
  if (valor === null || valor === undefined || valor === "") return null;
  return (
    <div className="rounded-2xl bg-white/80 p-4 ring-1 ring-pinho-100">
      <div className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-pinho-600">
        {icone} {rotulo}
      </div>
      <p className="whitespace-pre-wrap break-words text-pinho-900">{valor}</p>
    </div>
  );
}

export function FichaAmigo({ amigo, titulo }: { amigo: Ficha; titulo: string }) {
  const [aberto, setAberto] = useState(false);

  if (!aberto) {
    return (
      <button
        onClick={() => setAberto(true)}
        className="group subir flex w-full flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-cereja-400/50 bg-gradient-to-br from-cereja-50 to-ouro-100/60 px-6 py-10 text-center transition hover:border-cereja-500"
      >
        <span className="text-6xl transition group-hover:-rotate-6 group-hover:scale-110" aria-hidden>🎁</span>
        <span className="font-display text-xl font-semibold text-cereja-600">{titulo}</span>
        <span className="text-sm text-pinho-900/60">Toque para abrir</span>
      </button>
    );
  }

  return (
    <div className="revelar overflow-hidden rounded-3xl bg-gradient-to-br from-pinho-600 to-pinho-900 p-1 shadow-xl shadow-pinho-900/20">
      <div className="rounded-[1.35rem] bg-gradient-to-b from-pinho-50 to-white p-5 sm:p-6">
        <p className="text-xs font-bold uppercase tracking-widest text-cereja-500">{titulo}</p>
        <h3 className="mt-1 font-display text-3xl font-bold text-pinho-700 sm:text-4xl">{amigo.nome}</h3>
        <div className="mt-2 flex flex-wrap gap-2">
          <Selo>{rotuloFaixa(amigo.faixa_etaria)}</Selo>
          {amigo.e_crianca && amigo.responsaveis.length > 0 && (
            <Selo cor="ouro">Criança de {amigo.responsaveis.join(" e ")}</Selo>
          )}
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Item icone={<Sparkles className="size-3.5" />} rotulo="Lista de desejos" valor={amigo.lista_desejos} />
          </div>
          <Item icone={<Shirt className="size-3.5" />} rotulo="Tamanho de roupa" valor={amigo.tamanho_roupa} />
          <Item icone={<Footprints className="size-3.5" />} rotulo="Calçado" valor={amigo.tamanho_calcado} />
          <div className="sm:col-span-2">
            <Item icone={<Ban className="size-3.5" />} rotulo="Não gostaria de receber" valor={amigo.nao_quer} />
          </div>
          <div className="sm:col-span-2">
            <Item icone={<HandHeart className="size-3.5" />} rotulo="Pedido de oração" valor={amigo.pedido_oracao} />
          </div>
        </div>
        <p className="mt-5 flex items-center justify-center gap-1.5 text-sm text-pinho-900/55">
          <Heart className="size-4 fill-cereja-400 text-cereja-400" /> Guarde segredo!
        </p>
      </div>
    </div>
  );
}
