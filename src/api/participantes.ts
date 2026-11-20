import { apiRequest } from './client';
import type {
  AtualizarParticipanteRequest,
  CadastroParticipanteRequest,
  ParticipanteCadastrado,
  ParticipanteResumo,
} from '../types/api';

export function listarParticipantes(): Promise<ParticipanteResumo[]> {
  return apiRequest<ParticipanteResumo[]>('/participantes');
}

export function cadastrarParticipante(dados: CadastroParticipanteRequest): Promise<ParticipanteCadastrado> {
  return apiRequest<ParticipanteCadastrado>('/participantes', { method: 'POST', body: dados });
}

export function atualizarParticipante(
  participanteId: number,
  dados: AtualizarParticipanteRequest,
): Promise<ParticipanteCadastrado> {
  return apiRequest<ParticipanteCadastrado>(`/participantes/${participanteId}`, {
    method: 'PATCH',
    body: dados,
  });
}
