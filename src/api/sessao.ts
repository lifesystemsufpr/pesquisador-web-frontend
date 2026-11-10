import type { UsuarioLogado } from '../types/api';

const CHAVE_SESSAO = 'usuarioLogado';

export function salvarSessao(usuario: UsuarioLogado): void {
  localStorage.setItem(CHAVE_SESSAO, JSON.stringify(usuario));
}

export function obterSessao(): UsuarioLogado | null {
  try {
    const valor = localStorage.getItem(CHAVE_SESSAO);
    const usuario = valor ? (JSON.parse(valor) as UsuarioLogado) : null;
    // Descarta sessões em formato desconhecido: gravadas antes do campo `tipo`,
    // ou de administrador gravadas antes do token (que exigem novo login).
    if (usuario?.tipo === 'ADMIN') {
      return typeof usuario.token === 'string' && usuario.token ? usuario : null;
    }
    return usuario?.tipo === 'PESQUISADOR' ? usuario : null;
  } catch {
    return null;
  }
}

export function limparSessao(): void {
  localStorage.removeItem(CHAVE_SESSAO);
}

/** Token enviado no header Authorization; só administradores têm um. */
export function obterTokenSessao(): string | null {
  const usuario = obterSessao();
  return usuario?.tipo === 'ADMIN' ? usuario.token : null;
}
