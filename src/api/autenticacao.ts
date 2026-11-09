import { apiRequest } from './client';
import { limparSessao, obterTokenSessao } from './sessao';
import type { LoginRequest, MensagemApi, RedefinirSenhaPesquisadorRequest, UsuarioLogado } from '../types/api';

export { obterSessao, salvarSessao } from './sessao';

export function login(dados: LoginRequest): Promise<UsuarioLogado> {
  return apiRequest<UsuarioLogado>('/web/login', { method: 'POST', body: dados });
}

export function redefinirSenha(dados: RedefinirSenhaPesquisadorRequest): Promise<MensagemApi> {
  return apiRequest<MensagemApi>('/pesquisadores/senha', { method: 'PATCH', body: dados });
}

export function encerrarSessao(): void {
  // Invalida o token no servidor sem segurar a navegação; a sessão local é
  // limpa de qualquer forma.
  if (obterTokenSessao()) {
    apiRequest<void>('/web/logout', { method: 'POST' }).catch(() => undefined);
  }
  limparSessao();
}

/** Página inicial de cada perfil depois do login. */
export function rotaInicial(usuario: UsuarioLogado): string {
  return usuario.tipo === 'ADMIN' ? '/admin' : '/dashboard';
}
