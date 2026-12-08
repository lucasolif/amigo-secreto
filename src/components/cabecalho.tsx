"use client";

import { Gift, LogOut } from "lucide-react";
import { supabase } from "@/lib/supabase";

export function Cabecalho({ subtitulo, email }: { subtitulo: string; email?: string | null }) {
  return (
    <header className="mx-auto w-full max-w-3xl px-4 pt-8 pb-4 sm:pt-12">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-cereja-500 text-white shadow-lg shadow-cereja-500/30">
            <Gift className="size-6" />
          </div>
          <div>
            <h1 className="font-display text-[1.7rem] font-bold leading-tight text-pinho-700 sm:text-4xl">Amigo Secreto</h1>
            <p className="text-sm text-pinho-900/60">{subtitulo}</p>
          </div>
        </div>
        {email && (
          <button
            onClick={() => supabase.auth.signOut().then(() => location.reload())}
            className="mt-1 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-pinho-700 hover:bg-pinho-50"
            title={email}
          >
            <LogOut className="size-3.5" /> Sair
          </button>
        )}
      </div>
    </header>
  );
}

export function FaixaValor() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4">
      <div className="flex items-center gap-3 rounded-2xl border border-ouro-400/40 bg-ouro-100/80 px-4 py-3 text-ouro-600">
        <span className="text-2xl" aria-hidden>🎁</span>
        <p className="text-sm sm:text-base">
          O valor do presente é de <strong className="font-bold">até R$ 50,00</strong>.
        </p>
      </div>
    </div>
  );
}
