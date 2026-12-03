// Schema de erro retornado pelo backend (src/server.ts e src/routes/*.ts): { error: string }.
export interface ErroApi {
  error: string;
}

export interface Categoria {
  id: number;
  nome: string;
}

/** Opções de velocidade de reprodução do vídeo de um exercício no treino (1 = original). */
export const VELOCIDADES_EXECUCAO: { valor: number; rotulo: string }[] = [
  { valor: 0.25, rotulo: '0,25x' },
  { valor: 0.5, rotulo: '0,5x' },
  { valor: 0.75, rotulo: '0,75x' },
  { valor: 1, rotulo: '1x (original)' },
  { valor: 1.25, rotulo: '1,25x' },
  { valor: 1.5, rotulo: '1,5x' },
  { valor: 1.75, rotulo: '1,75x' },
  { valor: 2, rotulo: '2x' },
];

export interface Exercicio {
  id: number;
  nome: string;
  /** Vídeo exibido no app para participantes com avatar feminino. */
  videoUrlFeminino: string;
  /** Vídeo exibido no app para participantes com avatar masculino. */
  videoUrlMasculino: string;
  instrucao: string[];
  categoriaId: number;
  /** Inativo: some da seleção para novos treinos, mas continua nos treinos que já o usam. */
  ativo: boolean;
  /** Usado em algum treino ou sessão: não pode ser excluído, só inativado. */
  emUso?: boolean;
  criadoEm?: string;
}

/** Gênero do avatar escolhido pelo participante: define qual vídeo do exercício ele vê. */
export type GeneroAvatar = 'FEMININO' | 'MASCULINO';

export type FaseTreino = 'Iniciante' | 'Intermediário' | 'Avançado';
export type NivelTreino = number;

/** Item de exercício vinculado a um treino — formato usado tanto para enviar (POST/PUT) quanto para receber (GET) do backend. */
export interface ExercicioVinculado {
  exercicioId: number;
  ordem: number;
  series: number;
  descansoSegundos: number;
  descansoTransicaoSegundos: number;
  /** Tempo de cada série, em segundos ("Tempo de Série"). */
  tempoSerieSegundos: number;
  /** Velocidade de reprodução do vídeo deste exercício no app (1 = original). Não altera o tempo da série. */
  velocidadeExecucao: number;
}

/** Exercício vinculado enriquecido com nome/categoria para exibição (resolvidos no front a partir da Biblioteca de Exercícios já carregada, não vêm do backend). */
export interface ExercicioVinculadoDetalhado extends ExercicioVinculado {
  nome: string;
  categoria: string;
}

/** Corpo enviado em POST /treinos e PUT /treinos/{id} */
export interface TreinoCriarRequest {
  nome: string;
  instrucao: string;
  fase: FaseTreino;
  nivel: NivelTreino;
  quantidadeSemanas: number;
  /**
   * Ordem sequencial do treino na mesma fase+nível (1, 2, 3…).
   * Se omitido na criação, o backend atribui o próximo valor automaticamente.
   */
  ordem?: number;
  ativo?: boolean;
  exercicios: ExercicioVinculado[];
}

/** Corpo enviado em PUT /treinos/{id}. Mesma forma do request de criação */
export type TreinoAtualizarRequest = TreinoCriarRequest;

/** Item retornado por GET /treinos (usado nos cards da listagem) */
export interface TreinoResumo {
  id: number;
  nome: string;
  fase: FaseTreino;
  nivel: NivelTreino;
  /** Posição na sequência A→B→C… dentro da fase+nível. */
  ordem: number;
  ativo: boolean;
  quantidadeSemanas: number;
  duracaoEstimadaMinutos: number;
  quantidadeExercicios: number;
  /** Já realizado por algum participante: não pode ser excluído nem ter a estrutura alterada. */
  possuiSessoes: boolean;
}

/** Retornado por GET /treinos/{id}, POST /treinos e PUT /treinos/{id} */
export interface TreinoDetalhe {
  id: number;
  nome: string;
  instrucao: string;
  fase: FaseTreino;
  nivel: NivelTreino;
  ordem: number;
  ativo: boolean;
  quantidadeSemanas: number;
  duracaoEstimadaMinutos: number;
  /** Já realizado por algum participante: só nome, instrução e ativo podem ser alterados. */
  possuiSessoes: boolean;
  exercicios: ExercicioVinculado[];
}

export interface LoginRequest {
  email: string;
  senha: string;
}

interface UsuarioLogadoBase {
  usuarioId: number;
  nome: string;
  email: string;
}

export interface AdminLogado extends UsuarioLogadoBase {
  tipo: 'ADMIN';
  /** Token de sessão enviado em `Authorization: Bearer` nas rotas de administrador. */
  token: string;
}

export interface PesquisadorLogado extends UsuarioLogadoBase {
  tipo: 'PESQUISADOR';
  pesquisadorId: number;
}

/** Usuário retornado pelo login da área web; `tipo` define as telas que ele acessa. */
export type UsuarioLogado = AdminLogado | PesquisadorLogado;

export interface RedefinirSenhaPesquisadorRequest {
  email: string;
  novaSenha: string;
}

export interface MensagemApi {
  message: string;
}

export interface CadastroPesquisadorRequest {
  nome: string;
  email: string;
  senha: string;
}

export interface AtualizarPesquisadorRequest {
  nome: string;
  email: string;
  /** Se omitida ou vazia, a senha atual é mantida. */
  senha?: string;
}

export interface PesquisadorCadastrado {
  pesquisadorId: number;
  usuarioId: number;
  nome: string;
  email: string;
}

/** Item retornado por GET /pesquisadores. */
export type PesquisadorResumo = PesquisadorCadastrado;

/** Sexo declarado no cadastro (dado demográfico da pesquisa; ver Painel do Pesquisador). */
export type Sexo = 'FEMININO' | 'MASCULINO';

/**
 * Fase do programa como o backend envia/recebe (enum FaseTreino). Usada na fase
 * inicial do cadastro do participante; a progressão automática continua a partir dela.
 */
export type FaseCodigo = 'INICIANTE' | 'INTERMEDIARIO' | 'AVANCADO';

export interface CadastroParticipanteRequest {
  nome: string;
  cpf: string;
  email: string;
  senha: string;
  /** Formato "YYYY-MM-DD" (mesmo valor de um <input type="date">). */
  dataNascimento: string;
  sexo: Sexo;
  faseInicial: FaseCodigo;
}

export interface AtualizarParticipanteRequest {
  nome: string;
  cpf: string;
  email: string;
  /** Se omitida ou vazia, a senha atual é mantida. */
  senha?: string;
  dataNascimento: string;
  sexo: Sexo;
  faseInicial: FaseCodigo;
}

export interface ParticipanteCadastrado {
  participanteId: number;
  usuarioId: number;
  nome: string;
  email: string;
  cpf: string;
  dataAdesao: string;
  dataNascimento: string | null;
  sexo: Sexo | null;
  faseInicial: FaseCodigo;
  /** Devolvida só pela edição (PATCH), já recalculada se a fase inicial mudou. */
  faseAtual?: FaseCodigo;
}

/** Item retornado por GET /participantes. */
export interface ParticipanteResumo {
  participanteId: number;
  usuarioId: number;
  nome: string;
  email: string;
  cpf: string;
  dataAdesao: string;
  dataNascimento: string | null;
  sexo: Sexo | null;
  faseInicial: FaseCodigo;
  /** Fase em que o participante está agora (fase inicial + progressão pelos treinos). */
  faseAtual: FaseCodigo;
}
