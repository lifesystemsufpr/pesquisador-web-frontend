import { useEffect, useState } from 'react';

import { buscarRankingPesquisador } from '../../api/engajamento';
import type { RankingFaseDTO } from '../../types/engajamento';

interface EstadoRanking {
  rankings: RankingFaseDTO[] | null;
  carregando: boolean;
  erro: string | null;
}

/** Busca os 3 rankings por fase (Básico/Intermediário/Avançado) do Painel do Pesquisador. */
export function useRanking() {
  const [estado, setEstado] = useState<EstadoRanking>({ rankings: null, carregando: true, erro: null });

  useEffect(() => {
    let cancelado = false;

    setEstado((atual) => ({ ...atual, carregando: true }));

    buscarRankingPesquisador()
      .then((resposta) => {
        if (!cancelado) setEstado({ rankings: resposta.rankings, carregando: false, erro: null });
      })
      .catch((erro: unknown) => {
        if (cancelado) return;
        const mensagem = erro instanceof Error ? erro.message : 'Não foi possível carregar o ranking.';
        setEstado((atual) => ({ rankings: atual.rankings, carregando: false, erro: mensagem }));
      });

    return () => {
      cancelado = true;
    };
  }, []);

  return estado;
}
