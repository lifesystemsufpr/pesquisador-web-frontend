import { apiRequest } from './client';
import type { LoginRequest, MensagemApi, RedefinirSenhaPesquisadorRequest, UsuarioLogado } from '../types/api';

const CHAVE_SESSAO = 'usuarioLogado';

export function login(dados: LoginRequest): Promise<UsuarioLogado> {
  return apiRequest<UsuarioLogado>('/web/login', { method: 'POST', body: dados });
}

export function redefinirSenha(dados: RedefinirSenhaPesquisadorRequest): Promise<MensagemApi> {
  return apiRequest<MensagemApi>('/pesquisadores/senha', { method: 'PATCH', body: dados });
}

export function salvarSessao(usuario: UsuarioLogado): void {
  localStorage.setItem(CHAVE_SESSAO, JSON.stringify(usuario));
}

export function obterSessao(): UsuarioLogado | null {
  try {
    const valor = localStorage.getItem(CHAVE_SESSAO);
    const usuario = valor ? (JSON.parse(valor) as UsuarioLogado) : null;
    // Descarta sessões em formato desconhecido (ex.: gravadas antes do campo `tipo`).
    return usuario?.tipo === 'ADMIN' || usuario?.tipo === 'PESQUISADOR' ? usuario : null;
  } catch {
    return null;
  }
}

export function encerrarSessao(): void {
  localStorage.removeItem(CHAVE_SESSAO);
}

/** Página inicial de cada perfil depois do login. */
export function rotaInicial(usuario: UsuarioLogado): string {
  return usuario.tipo === 'ADMIN' ? '/admin' : '/dashboard';
}
