import { apiRequest } from './client';
import type { CadastroParticipanteRequest, ParticipanteCadastrado } from '../types/api';

export function cadastrarParticipante(dados: CadastroParticipanteRequest): Promise<ParticipanteCadastrado> {
  return apiRequest<ParticipanteCadastrado>('/participantes', { method: 'POST', body: dados });
}
