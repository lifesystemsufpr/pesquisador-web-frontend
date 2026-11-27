/**
 * Contrato de dados do Painel de indicadores (Dashboard do Pesquisador).
 *
 * Os dados vêm sempre do backend (`GET /dashboard`, ver `src/api/dashboard.ts`).
 * Este arquivo só tem tipos e pequenos helpers de apresentação — não há mocks aqui.
 *
 * Convenções:
 *  - Percentuais derivados (ex.: % de cada faixa etária) NÃO são armazenados: o front
 *    calcula a partir das contagens, evitando inconsistência entre números.
 *  - Taxas que o backend calcula (adesão, resposta) vêm em 0–100.
 *  - Campos que dependem de dado opcional no cadastro (idade, sexo) podem vir
 *    vazios/nulos quando o participante não tem esse dado — os componentes devem
 *    exibir "Sem dados" nesse caso, nunca um valor inventado.
 */

// ---------------------------------------------------------------------------
// Domínio
// ---------------------------------------------------------------------------

/** As 3 fases do programa de treino (mesmo domínio de `Treino.fase` no backend — não confundir com `Treino.nivel`, que é 1 ou 2). */
export type Fase = 'iniciante' | 'intermediario' | 'avancado';

export const ROTULO_FASE: Record<Fase, string> = {
  iniciante: 'Iniciante',
  intermediario: 'Intermediário',
  avancado: 'Avançado',
};

/** Faixas etárias do estudo (público 60+). */
export type FaixaEtaria = '60-64' | '65-69' | '70-74' | '75-79' | '80+';

export const ROTULO_FAIXA_ETARIA: Record<FaixaEtaria, string> = {
  '60-64': '60–64 anos',
  '65-69': '65–69 anos',
  '70-74': '70–74 anos',
  '75-79': '75–79 anos',
  '80+': '80+ anos',
};

/**
 * Faixas de intensidade de treino, calculadas a partir da percepção subjetiva de
 * esforço (escala OMNI, 0–10) — mesmo intervalo do gráfico de evolução do PSE:
 *  - Leve: 0 a 4
 *  - Moderada: 5 a 6
 *  - Vigorosa: 7 a 10
 */
export type FaixaEsforco = 'leve' | 'moderada' | 'vigorosa';

export const ROTULO_FAIXA_ESFORCO: Record<FaixaEsforco, string> = {
  leve: 'Leve (0–4)',
  moderada: 'Moderada (5–6)',
  vigorosa: 'Vigorosa (7–10)',
};

// ---------------------------------------------------------------------------
// Filtros globais (não há filtro de instituição, por decisão de escopo)
// ---------------------------------------------------------------------------

export type PeriodoDias = 7 | 30 | 90 | 365;
export type FiltroSexo = 'todos' | 'feminino' | 'masculino';
export type FiltroFaixaEtaria = 'todas' | FaixaEtaria;

export interface FiltrosDashboard {
  periodoDias: PeriodoDias;
  sexo: FiltroSexo;
  faixaEtaria: FiltroFaixaEtaria;
}

export const FILTROS_PADRAO: FiltrosDashboard = {
  periodoDias: 30,
  sexo: 'todos',
  faixaEtaria: 'todas',
};

export interface OpcaoFiltro<T> {
  valor: T;
  rotulo: string;
}

export const OPCOES_PERIODO: OpcaoFiltro<PeriodoDias>[] = [
  { valor: 7, rotulo: 'últimos 7 dias' },
  { valor: 30, rotulo: 'últimos 30 dias' },
  { valor: 90, rotulo: 'últimos 90 dias' },
  { valor: 365, rotulo: 'últimos 12 meses' },
];

/** Rótulo curto do período, usado em títulos dinâmicos de indicadores (ex.: "Participantes Ativos (Este Mês)"). */
export const ROTULO_PERIODO_CURTO: Record<PeriodoDias, string> = {
  7: 'Última Semana',
  30: 'Este Mês',
  90: 'Último Trimestre',
  365: 'Último Ano',
};

export const OPCOES_SEXO: OpcaoFiltro<FiltroSexo>[] = [
  { valor: 'todos', rotulo: 'todos' },
  { valor: 'feminino', rotulo: 'feminino' },
  { valor: 'masculino', rotulo: 'masculino' },
];

export const OPCOES_FAIXA_ETARIA: OpcaoFiltro<FiltroFaixaEtaria>[] = [
  { valor: 'todas', rotulo: 'todas' },
  { valor: '60-64', rotulo: ROTULO_FAIXA_ETARIA['60-64'] },
  { valor: '65-69', rotulo: ROTULO_FAIXA_ETARIA['65-69'] },
  { valor: '70-74', rotulo: ROTULO_FAIXA_ETARIA['70-74'] },
  { valor: '75-79', rotulo: ROTULO_FAIXA_ETARIA['75-79'] },
  { valor: '80+', rotulo: ROTULO_FAIXA_ETARIA['80+'] },
];

// ---------------------------------------------------------------------------
// Contrato dos dados
// ---------------------------------------------------------------------------

export interface KpisDashboard {
  totalParticipantes: number;
  /** Crescimento do total de participantes no mês, em %. */
  variacaoTotalMensalPct: number;
  /**
   * Participantes que realizaram ao menos 1 sessão com 50% ou mais do treino concluído,
   * dentro do período filtrado (`FiltrosDashboard.periodoDias`).
   */
  participantesAtivos: number;
  /** `null` quando nenhum participante do grupo filtrado tem data de nascimento cadastrada. */
  mediaIdade: number | null;
  /**
   * Adesão do grupo no período (0–100), relativa à meta de 3 sessões/semana
   * (3 = 100%, 2 ≈ 67%, 1 ≈ 33%, 0 = 0%).
   */
  taxaAdesaoPct: number;
  /** Variação da adesão vs. o período anterior de mesma duração, em pontos percentuais. */
  variacaoAdesaoPp: number;
  /** Média de treinos contabilizados por participante por semana (frequência semanal média). */
  frequenciaSemanal: number;
  /** % de sessões finalizadas no período que contaram como treino (50% ou mais concluído). */
  treinosConcluidosPct: number;
  /** % de treinos finalizados no período, encerrados antes de 50%. */
  treinosInterrompidosPct: number;
}

export interface SerieEsforco {
  fase: Fase;
  /**
   * PSE média por semana (0–10); mesmo tamanho de `EvolucaoPse.semanas`.
   * `null` = semana sem respostas OMNI de sessões válidas (≥50%) — sem inventar nem carregar valor.
   */
  valores: (number | null)[];
}

export interface EvolucaoPse {
  /** Rótulos do eixo X (uma entrada por semana). */
  semanas: string[];
  series: SerieEsforco[];
  /** Leitura interpretativa exibida abaixo do gráfico. */
  leitura: string;
}

export interface ParticipanteEsforco {
  participanteId: number;
  nome: string;
}

/** Grupo de participantes cuja percepção de esforço, no período filtrado, caiu nesta faixa de intensidade. */
export interface GrupoIntensidade {
  nivel: FaixaEsforco;
  participantes: ParticipanteEsforco[];
}

/**
 * Card de alerta de esforço — sem CRUD: as 3 faixas (Leve/Moderada/Vigorosa) e a
 * quantidade/nomes de participantes em cada uma são calculadas em código a partir
 * das respostas de percepção de esforço do período filtrado.
 */
export interface AlertaEsforco {
  porIntensidade: GrupoIntensidade[];
  /** Faixa com mais respostas no período (contagem de sessões, não de pessoas); `null` sem nenhuma resposta. */
  faixaMaisRespondida: FaixaEsforco | null;
  totalRespostas: number;
}

export interface DistribuicaoSexo {
  feminino: number;
  masculino: number;
}

export interface ContagemFaixaEtaria {
  faixa: FaixaEtaria;
  participantes: number;
}

export interface AdesaoFaixaEtaria {
  faixa: FaixaEtaria;
  /**
   * Mesma regra da taxa de adesão do painel, por faixa etária
   * (meta de 3 sessões/semana = 100%).
   */
  taxaAdesaoPct: number;
}

export interface ContagemEsforco {
  faixa: FaixaEsforco;
  participantes: number;
}

export interface FaseEsforco {
  fase: Fase;
  participantes: number;
  porEsforco: ContagemEsforco[];
}

export interface ProgressaoFase {
  iniciantesParaIntermediario: number;
  /** % de iniciantes que progrediram para intermediário no período, sobre o total que já foi iniciante. */
  iniciantesParaIntermediarioPct: number;
  intermediariosParaAvancado: number;
  /** % de intermediários que progrediram para avançado no período, sobre o total que já foi intermediário. */
  intermediariosParaAvancadoPct: number;
  /** Tempo médio, em semanas, até a mudança de fase. */
  semanasMediasAteIntermediario: number;
  semanasMediasAteAvancado: number;
}

export interface DashboardDados {
  kpis: KpisDashboard;
  evolucaoPse: EvolucaoPse;
  alertasEsforco: AlertaEsforco;
  distribuicaoSexo: DistribuicaoSexo;
  distribuicaoIdade: ContagemFaixaEtaria[];
  adesaoPorFaixaEtaria: AdesaoFaixaEtaria[];
  fasesEsforco: FaseEsforco[];
  progressaoFase: ProgressaoFase;
}
