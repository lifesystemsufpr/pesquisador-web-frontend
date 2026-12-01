import type { FaseCodigo } from '../types/api';

/** Opções do campo "Fase inicial", na ordem do programa. */
export const OPCOES_FASE: { valor: FaseCodigo; rotulo: string }[] = [
  { valor: 'INICIANTE', rotulo: 'Iniciante' },
  { valor: 'INTERMEDIARIO', rotulo: 'Intermediário' },
  { valor: 'AVANCADO', rotulo: 'Avançado' },
];

export function rotuloFase(fase: FaseCodigo | null | undefined): string {
  return OPCOES_FASE.find((opcao) => opcao.valor === fase)?.rotulo ?? 'Iniciante';
}
