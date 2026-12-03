import { apiRequest } from './client';
import type { Exercicio } from '../types/api';

export interface FiltrosExercicios {
  busca?: string;
  categoriaId?: number;
}

export function listarExercicios(filtros: FiltrosExercicios = {}): Promise<Exercicio[]> {
  const parametros = new URLSearchParams();
  if (filtros.busca && filtros.busca.trim()) {
    parametros.set('busca', filtros.busca.trim());
  }
  if (filtros.categoriaId) {
    parametros.set('categoriaId', String(filtros.categoriaId));
  }
  const query = parametros.toString();
  return apiRequest<Exercicio[]>(`/exercicios${query ? `?${query}` : ''}`);
}

export function buscarExercicio(id: number): Promise<Exercicio> {
  return apiRequest<Exercicio>(`/exercicios/${id}`);
}

export interface DadosExercicio {
  nome: string;
  categoriaId: number;
  instrucao?: string[];
  /** Vídeo para o avatar feminino (obrigatório no cadastro). */
  videoFeminino?: File;
  /** Vídeo para o avatar masculino (obrigatório no cadastro). */
  videoMasculino?: File;
  /** Só na edição: false tira o exercício da biblioteca para novos treinos. */
  ativo?: boolean;
}

function montarFormData(dados: Partial<DadosExercicio>): FormData {
  const formData = new FormData();
  if (dados.nome !== undefined) formData.set('nome', dados.nome);
  if (dados.categoriaId !== undefined) formData.set('categoriaId', String(dados.categoriaId));
  if (dados.instrucao !== undefined) formData.set('instrucao', JSON.stringify(dados.instrucao));
  if (dados.videoFeminino) formData.set('videoFeminino', dados.videoFeminino);
  if (dados.videoMasculino) formData.set('videoMasculino', dados.videoMasculino);
  if (dados.ativo !== undefined) formData.set('ativo', String(dados.ativo));
  return formData;
}

export function criarExercicio(
  dados: DadosExercicio & { videoFeminino: File; videoMasculino: File },
): Promise<Exercicio> {
  return apiRequest<Exercicio>('/exercicios', { method: 'POST', body: montarFormData(dados) });
}

export function atualizarExercicio(id: number, dados: Partial<DadosExercicio>): Promise<Exercicio> {
  return apiRequest<Exercicio>(`/exercicios/${id}`, { method: 'PATCH', body: montarFormData(dados) });
}

export function removerExercicio(id: number): Promise<void> {
  return apiRequest<void>(`/exercicios/${id}`, { method: 'DELETE' });
}
