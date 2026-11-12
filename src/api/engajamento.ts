import { apiRequest } from './client';
import type { RankingPesquisadorDTO } from '../types/engajamento';

/** Os 3 rankings (Básico, Intermediário, Avançado) exibidos no Painel do Pesquisador. */
export function buscarRankingPesquisador(): Promise<RankingPesquisadorDTO> {
  return apiRequest<RankingPesquisadorDTO>('/engajamento/ranking');
}
