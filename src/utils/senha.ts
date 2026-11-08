// Mesma regra validada pelo backend (src/utils/senha.ts do exercicios-app-backend).
export const MENSAGEM_REGRA_SENHA = 'A senha deve ter pelo menos 8 caracteres, com letras e números.';

export function senhaAtendeRegra(senha: string): boolean {
  return senha.length >= 8 && /[a-zA-Z]/.test(senha) && /[0-9]/.test(senha);
}
