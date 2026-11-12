/** Mesmo domínio de `Treino.fase` no backend (ver também `Fase` em `dashboard.types.ts`, que usa a versão em minúsculas). */
export type FaseTreino = 'INICIANTE' | 'INTERMEDIARIO' | 'AVANCADO';

/** Linha de um ranking de gamificação (mesmo contrato usado no app do participante). */
export interface RankingItemDTO {
  participanteId: number;
  posicao: number;
  nome: string;
  pontos: number;
  estrelas: number;
  medalhas: number;
  trofeus: number;
  ehVoce: boolean;
}

/** Ranking de uma única fase, retornado por `GET /engajamento/ranking`. */
export interface RankingFaseDTO {
  fase: FaseTreino;
  faseLabel: string;
  itens: RankingItemDTO[];
  totalParticipantes: number;
}

/** Resposta de `GET /engajamento/ranking`: um ranking por fase do programa. */
export interface RankingPesquisadorDTO {
  rankings: RankingFaseDTO[];
}
