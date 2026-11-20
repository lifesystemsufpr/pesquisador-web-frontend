import { apiRequest } from './client';
import type {
  AtualizarPesquisadorRequest,
  CadastroPesquisadorRequest,
  PesquisadorCadastrado,
  PesquisadorResumo,
} from '../types/api';

export function listarPesquisadores(): Promise<PesquisadorResumo[]> {
  return apiRequest<PesquisadorResumo[]>('/pesquisadores');
}

export function cadastrarPesquisador(dados: CadastroPesquisadorRequest): Promise<PesquisadorCadastrado> {
  return apiRequest<PesquisadorCadastrado>('/pesquisadores', { method: 'POST', body: dados });
}

export function atualizarPesquisador(
  pesquisadorId: number,
  dados: AtualizarPesquisadorRequest,
): Promise<PesquisadorCadastrado> {
  return apiRequest<PesquisadorCadastrado>(`/pesquisadores/${pesquisadorId}`, {
    method: 'PATCH',
    body: dados,
  });
}

export function excluirPesquisador(pesquisadorId: number): Promise<void> {
  return apiRequest<void>(`/pesquisadores/${pesquisadorId}`, { method: 'DELETE' });
}
