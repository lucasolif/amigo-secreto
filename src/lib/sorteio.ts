// Sorteio em ciclo: A → B → C → … → A.
// Todos dão e recebem exatamente um presente (funciona com número par ou ímpar),
// ninguém tira a si mesmo, e responsável/criança vinculados nunca se tiram.

export type Par = { doador_id: number; receptor_id: number };
export type Vinculo = { responsavel_id: number; crianca_id: number };

function embaralhar<T>(lista: T[]): T[] {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    const j = buf[0] % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function sortear(ids: number[], vinculos: Vinculo[]): Par[] {
  if (ids.length < 3) {
    throw new Error("São necessárias pelo menos 3 pessoas cadastradas para sortear.");
  }

  const proibido = new Set<string>();
  for (const v of vinculos) {
    proibido.add(`${v.responsavel_id}-${v.crianca_id}`);
    proibido.add(`${v.crianca_id}-${v.responsavel_id}`);
  }
  const pode = (a: number, b: number) => a !== b && !proibido.has(`${a}-${b}`);

  // Busca com backtracking em ordem aleatória (rápido para grupos pequenos).
  const MAX_PASSOS = 200_000;
  for (let tentativa = 0; tentativa < 20; tentativa++) {
    const ordem = embaralhar(ids);
    const inicio = ordem[0];
    const caminho = [inicio];
    const usado = new Set([inicio]);
    let passos = 0;

    const busca = (): boolean => {
      if (++passos > MAX_PASSOS) return false;
      const ultimo = caminho[caminho.length - 1];
      if (caminho.length === ids.length) return pode(ultimo, inicio);
      for (const prox of embaralhar(ordem)) {
        if (usado.has(prox) || !pode(ultimo, prox)) continue;
        caminho.push(prox);
        usado.add(prox);
        if (busca()) return true;
        caminho.pop();
        usado.delete(prox);
      }
      return false;
    };

    if (busca()) {
      return caminho.map((id, i) => ({
        doador_id: id,
        receptor_id: caminho[(i + 1) % caminho.length],
      }));
    }
  }
  throw new Error(
    "Não foi possível montar um sorteio sem que responsáveis e crianças se tirem. Cadastre mais pessoas."
  );
}
