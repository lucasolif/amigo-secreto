"use client";

import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={cx(
        "subir rounded-3xl border border-pinho-100 bg-white/85 p-5 shadow-[0_8px_30px_-12px_rgba(28,79,58,0.25)] backdrop-blur sm:p-7",
        className
      )}
    >
      {children}
    </section>
  );
}

export function Titulo({ children, icone }: { children: ReactNode; icone?: ReactNode }) {
  return (
    <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-semibold text-pinho-700 sm:text-2xl">
      {icone}
      {children}
    </h2>
  );
}

type Variante = "primario" | "secundario" | "perigo" | "fantasma" | "claro";
const variantes: Record<Variante, string> = {
  primario: "bg-pinho-600 text-white hover:bg-pinho-700 shadow-sm",
  secundario: "bg-cereja-500 text-white hover:bg-cereja-600 shadow-sm",
  perigo: "bg-white text-cereja-600 border border-cereja-100 hover:bg-cereja-50",
  fantasma: "bg-transparent text-pinho-700 hover:bg-pinho-50",
  claro: "bg-white text-pinho-700 hover:bg-pinho-50 shadow-sm",
};

export function Botao({
  variante = "primario",
  carregando,
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variante?: Variante; carregando?: boolean }) {
  return (
    <button
      {...props}
      disabled={props.disabled || carregando}
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50",
        variantes[variante],
        className
      )}
    >
      {carregando && <Loader2 className="size-4 animate-spin" />}
      {children}
    </button>
  );
}

const campo =
  "w-full rounded-2xl border border-pinho-100 bg-white px-4 py-2.5 text-[15px] text-pinho-900 outline-none transition placeholder:text-pinho-900/35 focus:border-pinho-500 focus:ring-4 focus:ring-pinho-100 disabled:bg-pinho-50/60 disabled:text-pinho-900/70";

export function Campo({ rotulo, dica, children }: { rotulo: string; dica?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-pinho-700">{rotulo}</span>
      {children}
      {dica && <span className="mt-1 block text-xs text-pinho-900/55">{dica}</span>}
    </label>
  );
}

export const Input = (p: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={cx(campo, p.className)} />;

export const Textarea = (p: TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <textarea rows={4} {...p} className={cx(campo, "min-h-28 resize-y leading-relaxed", p.className)} />
);

export const Select = (p: SelectHTMLAttributes<HTMLSelectElement>) => (
  <select {...p} className={cx(campo, "appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%231c4f3a%22 stroke-width=%222.5%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:14px] bg-[right_1rem_center] bg-no-repeat pr-10", p.className)} />
);

export function Selo({ children, cor = "pinho" }: { children: ReactNode; cor?: "pinho" | "cereja" | "ouro" | "cinza" }) {
  const cores = {
    pinho: "bg-pinho-50 text-pinho-700 ring-pinho-100",
    cereja: "bg-cereja-50 text-cereja-600 ring-cereja-100",
    ouro: "bg-ouro-100 text-ouro-600 ring-ouro-400/30",
    cinza: "bg-stone-100 text-stone-500 ring-stone-200",
  };
  return <span className={cx("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1", cores[cor])}>{children}</span>;
}

export function Aviso({ tipo = "info", children }: { tipo?: "info" | "erro" | "ok"; children: ReactNode }) {
  const t = {
    info: "bg-pinho-50 text-pinho-700 border-pinho-100",
    erro: "bg-cereja-50 text-cereja-600 border-cereja-100",
    ok: "bg-pinho-50 text-pinho-700 border-pinho-200",
  };
  return <div className={cx("subir rounded-2xl border px-4 py-3 text-sm", t[tipo])}>{children}</div>;
}

export function Carregando() {
  return (
    <div className="flex flex-1 items-center justify-center py-24 text-pinho-600">
      <Loader2 className="size-8 animate-spin" />
    </div>
  );
}
