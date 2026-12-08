export type FaixaEtaria = "crianca" | "adolescente" | "adulto" | "idoso";

export const FAIXAS: { valor: FaixaEtaria; rotulo: string }[] = [
  { valor: "crianca", rotulo: "Criança (até 12 anos)" },
  { valor: "adolescente", rotulo: "Adolescente (13 a 17)" },
  { valor: "adulto", rotulo: "Adulto" },
  { valor: "idoso", rotulo: "60 anos ou mais" },
];

export const rotuloFaixa = (f?: string | null) =>
  FAIXAS.find((x) => x.valor === f)?.rotulo ?? "—";

export type Ficha = {
  id: number;
  nome: string;
  cadastrada: boolean;
  lista_desejos: string | null;
  faixa_etaria: FaixaEtaria | null;
  tamanho_roupa: string | null;
  tamanho_calcado: number | null;
  nao_quer: string | null;
  pedido_oracao: string | null;
  e_crianca: boolean;
  responsaveis: string[];
};

export type FichaCrianca = Ficha & { amigo: Ficha | null };

export type MeusDados = {
  eu: Ficha | null;
  amigo?: Ficha | null;
  criancas?: FichaCrianca[];
  sorteio_realizado: boolean;
};

export type Pessoa = {
  id: number;
  nome: string;
  telefone: string | null;
  email: string | null;
  cadastrada: boolean;
};
