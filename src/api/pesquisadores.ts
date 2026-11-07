import { apiRequest } from './client';
import type { CadastroPesquisadorRequest, PesquisadorCadastrado } from '../types/api';

export function cadastrarPesquisador(dados: CadastroPesquisadorRequest): Promise<PesquisadorCadastrado> {
  return apiRequest<PesquisadorCadastrado>('/pesquisadores', { method: 'POST', body: dados });
}
