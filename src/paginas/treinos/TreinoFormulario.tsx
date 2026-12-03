import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import '../../EstilosTreinos.css';
import { ApiError } from '../../api/client';
import { listarCategorias } from '../../api/categorias';
import { listarExercicios } from '../../api/exercicios';
import { atualizarTreino, buscarTreino, criarTreino } from '../../api/treinos';
import { IconeLixeira } from '../../componentes/icones';
import { ModalConfirmacaoSaida } from '../exercicios/ModalConfirmacaoSaida';
import { ModalSucessoTreino } from './ModalSucessoTreino';
import { SelecaoExerciciosTreino } from './SelecaoExerciciosTreino';
import { VELOCIDADES_EXECUCAO } from '../../types/api';
import type {
  Categoria,
  Exercicio,
  ExercicioVinculado,
  ExercicioVinculadoDetalhado,
  FaseTreino,
  NivelTreino,
  TreinoCriarRequest,
  TreinoDetalhe,
} from '../../types/api';

export type ModoFormularioTreino = 'criar' | 'editar' | 'visualizar';

type TreinoFormularioProps = {
  modo: ModoFormularioTreino;
};

const NIVEIS: NivelTreino[] = [1, 2];

/** Campos da edição em lote; string vazia significa "manter o valor atual". */
type CamposEdicaoLote = {
  series: string;
  tempoSerie: string;
  descanso: string;
  descansoTransicao: string;
  velocidade: string;
};

const EDICAO_LOTE_VAZIA: CamposEdicaoLote = {
  series: '',
  tempoSerie: '',
  descanso: '',
  descansoTransicao: '',
  velocidade: '',
};

/** Campos numéricos são de texto (sem as setas do navegador): descarta o que não for dígito. */
function apenasDigitos(valor: string): string {
  return valor.replace(/\D/g, '');
}

/** Converte o texto de um campo do lote: `undefined` se vazio, `null` se inválido. */
function lerNumeroLote(valor: string, minimo: number): number | undefined | null {
  if (valor.trim() === '') return undefined;
  const numero = Number(valor);
  return Number.isInteger(numero) && numero >= minimo ? numero : null;
}

/**
 * Tela cheia (não é modal) de criação/edição/visualização de treino, seguindo
 * o layout do Figma: cabeçalho com título + ações, seção "Informações Gerais"
 * e "Parâmetros" lado a lado, e tabela de "Exercícios Selecionados" abaixo.
 */
export function TreinoFormulario({ modo }: TreinoFormularioProps) {
  const { id } = useParams();
  const treinoId = id ? Number(id) : undefined;
  const navigate = useNavigate();

  const modoAtual = modo;
  const somenteLeitura = modoAtual === 'visualizar';

  const [treinoCarregado, setTreinoCarregado] = React.useState<TreinoDetalhe | null>(null);
  /**
   * Treino já realizado por participantes: a estrutura (fase, nível, semanas, ordem e
   * exercícios) fica travada para preservar o histórico. Nome, instrução e ativo continuam editáveis.
   */
  const estruturaBloqueada = modoAtual === 'editar' && Boolean(treinoCarregado?.possuiSessoes);
  const estruturaSomenteLeitura = somenteLeitura || estruturaBloqueada;
  const [carregandoDetalhe, setCarregandoDetalhe] = React.useState(Boolean(treinoId));
  const [erroCarregamento, setErroCarregamento] = React.useState<string | null>(null);

  const [categorias, setCategorias] = React.useState<Categoria[]>([]);
  const [exerciciosDisponiveis, setExerciciosDisponiveis] = React.useState<Exercicio[]>([]);

  const [nome, setNome] = React.useState('');
  const [instrucao, setInstrucao] = React.useState('');
  const [fase, setFase] = React.useState<FaseTreino>('Iniciante');
  const [nivel, setNivel] = React.useState<NivelTreino>(1);
  const [quantidadeSemanas, setQuantidadeSemanas] = React.useState(4);
  /** Vazio na criação = backend atribui a próxima ordem da fase+nível. */
  const [ordem, setOrdem] = React.useState<string>('');
  const [ativo, setAtivo] = React.useState(true);
  const [exercicios, setExercicios] = React.useState<ExercicioVinculado[]>([]);

  const [selecionandoExercicios, setSelecionandoExercicios] = React.useState(false);
  const [modificado, setModificado] = React.useState(false);
  const [confirmandoSaida, setConfirmandoSaida] = React.useState(false);
  const [sucessoAberto, setSucessoAberto] = React.useState(false);
  const [salvando, setSalvando] = React.useState(false);
  const [erro, setErro] = React.useState<string | null>(null);

  // Edição em lote: exercícios marcados na tabela recebem os mesmos valores de uma vez.
  const [selecionadosLote, setSelecionadosLote] = React.useState<Set<number>>(() => new Set());
  const [camposLote, setCamposLote] = React.useState<CamposEdicaoLote>(EDICAO_LOTE_VAZIA);
  const [erroLote, setErroLote] = React.useState<string | null>(null);

  React.useEffect(() => {
    listarCategorias().then(setCategorias).catch(() => undefined);
    listarExercicios().then(setExerciciosDisponiveis).catch(() => undefined);
  }, []);

  React.useEffect(() => {
    if (!treinoId) {
      return;
    }
    let cancelado = false;
    setCarregandoDetalhe(true);
    setErroCarregamento(null);
    buscarTreino(treinoId)
      .then((detalhe) => {
        if (cancelado) return;
        setTreinoCarregado(detalhe);
        setNome(detalhe.nome);
        setInstrucao(detalhe.instrucao);
        setFase(detalhe.fase);
        setNivel(detalhe.nivel);
        setQuantidadeSemanas(detalhe.quantidadeSemanas);
        setOrdem(String(detalhe.ordem));
        setAtivo(detalhe.ativo);
        setExercicios(
          [...detalhe.exercicios]
            .sort((a, b) => a.ordem - b.ordem)
            .map((item, indice) => ({ ...item, ordem: indice + 1 })),
        );
      })
      .catch((erroCapturado) => {
        if (cancelado) return;
        setErroCarregamento(
          erroCapturado instanceof ApiError ? erroCapturado.message : 'Não foi possível carregar este treino.',
        );
      })
      .finally(() => {
        if (!cancelado) setCarregandoDetalhe(false);
      });
    return () => {
      cancelado = true;
    };
  }, [treinoId]);

  const exercicioPorId = React.useMemo(() => {
    const mapa = new Map<number, Exercicio>();
    exerciciosDisponiveis.forEach((exercicio) => mapa.set(exercicio.id, exercicio));
    return mapa;
  }, [exerciciosDisponiveis]);

  const categoriaPorId = React.useMemo(() => {
    const mapa = new Map<number, Categoria>();
    categorias.forEach((categoria) => mapa.set(categoria.id, categoria));
    return mapa;
  }, [categorias]);

  const exerciciosDetalhados: ExercicioVinculadoDetalhado[] = exercicios.map((vinculo) => {
    const exercicio = exercicioPorId.get(vinculo.exercicioId);
    const categoria = exercicio ? categoriaPorId.get(exercicio.categoriaId) : undefined;
    return {
      ...vinculo,
      nome: exercicio?.nome ?? 'Exercício não encontrado',
      categoria: categoria?.nome ?? '—',
    };
  });

  function marcarModificado() {
    if (!somenteLeitura) setModificado(true);
  }

  function adicionarExercicios(exerciciosSelecionados: Exercicio[]) {
    const idsJaVinculados = new Set(exercicios.map((e) => e.exercicioId));
    const novos: ExercicioVinculado[] = exerciciosSelecionados
      .filter((e) => !idsJaVinculados.has(e.id))
      .map((e, index) => ({
        exercicioId: e.id,
        ordem: exercicios.length + index + 1,
        series: 3,
        descansoSegundos: 30,
        descansoTransicaoSegundos: 30,
        tempoSerieSegundos: 30,
        velocidadeExecucao: 1,
      }));
    setExercicios((atual) => [...atual, ...novos]);
    setModificado(true);
    setSelecionandoExercicios(false);
  }

  function removerExercicio(exercicioId: number) {
    setExercicios((atual) =>
      atual
        .filter((e) => e.exercicioId !== exercicioId)
        .map((item, indice) => ({ ...item, ordem: indice + 1 })),
    );
    setSelecionadosLote((atual) => {
      const novo = new Set(atual);
      novo.delete(exercicioId);
      return novo;
    });
    setModificado(true);
  }

  function moverExercicio(exercicioId: number, direcao: -1 | 1) {
    setExercicios((atual) => {
      const indice = atual.findIndex((e) => e.exercicioId === exercicioId);
      const destino = indice + direcao;
      if (indice < 0 || destino < 0 || destino >= atual.length) return atual;
      const copia = [...atual];
      const [item] = copia.splice(indice, 1);
      copia.splice(destino, 0, item);
      return copia.map((e, i) => ({ ...e, ordem: i + 1 }));
    });
    setModificado(true);
  }

  const todosSelecionadosLote =
    exercicios.length > 0 && exercicios.every((e) => selecionadosLote.has(e.exercicioId));
  const algunsSelecionadosLote = !todosSelecionadosLote && selecionadosLote.size > 0;
  const algumCampoLotePreenchido = Object.values(camposLote).some((valor) => valor.trim() !== '');

  function alternarSelecaoLote(exercicioId: number) {
    setSelecionadosLote((atual) => {
      const novo = new Set(atual);
      if (novo.has(exercicioId)) novo.delete(exercicioId);
      else novo.add(exercicioId);
      return novo;
    });
  }

  function alternarTodosLote() {
    setSelecionadosLote(todosSelecionadosLote ? new Set() : new Set(exercicios.map((e) => e.exercicioId)));
  }

  function atualizarCampoLote(campo: keyof CamposEdicaoLote, valor: string) {
    setCamposLote((atual) => ({ ...atual, [campo]: valor }));
    setErroLote(null);
  }

  function cancelarEdicaoLote() {
    setSelecionadosLote(new Set());
    setCamposLote(EDICAO_LOTE_VAZIA);
    setErroLote(null);
  }

  function aplicarEdicaoLote() {
    const series = lerNumeroLote(camposLote.series, 1);
    const tempoSerie = lerNumeroLote(camposLote.tempoSerie, 1);
    const descanso = lerNumeroLote(camposLote.descanso, 0);
    const descansoTransicao = lerNumeroLote(camposLote.descansoTransicao, 0);
    const velocidade = camposLote.velocidade === '' ? undefined : Number(camposLote.velocidade);

    if (series === null) return setErroLote('Séries deve ser um número inteiro maior que zero.');
    if (tempoSerie === null) return setErroLote('Tempo de série deve ser um número inteiro maior que zero.');
    if (descanso === null) return setErroLote('Descanso entre séries deve ser um número inteiro maior ou igual a zero.');
    if (descansoTransicao === null) {
      return setErroLote('Descanso entre exercícios deve ser um número inteiro maior ou igual a zero.');
    }

    setExercicios((atual) =>
      atual.map((e) =>
        selecionadosLote.has(e.exercicioId)
          ? {
              ...e,
              ...(series !== undefined ? { series } : {}),
              ...(tempoSerie !== undefined ? { tempoSerieSegundos: tempoSerie } : {}),
              ...(descanso !== undefined ? { descansoSegundos: descanso } : {}),
              ...(descansoTransicao !== undefined ? { descansoTransicaoSegundos: descansoTransicao } : {}),
              ...(velocidade !== undefined ? { velocidadeExecucao: velocidade } : {}),
            }
          : e,
      ),
    );
    setModificado(true);
    cancelarEdicaoLote();
  }

  function atualizarSeries(exercicioId: number, series: number) {
    setExercicios((atual) => atual.map((e) => (e.exercicioId === exercicioId ? { ...e, series } : e)));
    setModificado(true);
  }

  function atualizarTemposerieExercicio(exercicioId: number, tempoSerieSegundos: number) {
    setExercicios((atual) =>
      atual.map((e) => (e.exercicioId === exercicioId ? { ...e, tempoSerieSegundos } : e)),
    );
    setModificado(true);
  }

  function atualizarVelocidadeExecucao(exercicioId: number, velocidadeExecucao: number) {
    setExercicios((atual) =>
      atual.map((e) => (e.exercicioId === exercicioId ? { ...e, velocidadeExecucao } : e)),
    );
    setModificado(true);
  }

  function atualizarDescansoExercicio(exercicioId: number, descansoSegundos: number) {
    setExercicios((atual) =>
      atual.map((e) => (e.exercicioId === exercicioId ? { ...e, descansoSegundos } : e)),
    );
    setModificado(true);
  }

  function atualizarDescansoTransicao(exercicioId: number, descansoTransicaoSegundos: number) {
    setExercicios((atual) =>
      atual.map((e) => (e.exercicioId === exercicioId ? { ...e, descansoTransicaoSegundos } : e)),
    );
    setModificado(true);
  }

  const duracaoEstimadaPreview = calcularDuracaoPreview(exercicios);
  const duracaoExibida =
    modoAtual === 'visualizar' && treinoCarregado ? treinoCarregado.duracaoEstimadaMinutos : duracaoEstimadaPreview;

  async function handleSubmit(evento: React.FormEvent) {
    evento.preventDefault();
    setErro(null);

    if (!nome.trim()) {
      setErro('Informe o nome do treino.');
      return;
    }
    if (!instrucao.trim()) {
      setErro('Informe a instrução de uso de materiais.');
      return;
    }
    if (exercicios.length === 0) {
      setErro('Selecione ao menos um exercício para o treino.');
      return;
    }

    const ordemNumero = ordem.trim() === '' ? undefined : Number(ordem);
    if (ordemNumero !== undefined && (!Number.isInteger(ordemNumero) || ordemNumero <= 0)) {
      setErro('A ordem na sequência deve ser um número inteiro maior que zero.');
      return;
    }

    const dados: TreinoCriarRequest = {
      nome: nome.trim(),
      instrucao: instrucao.trim(),
      fase,
      nivel,
      quantidadeSemanas: Number(quantidadeSemanas),
      ...(ordemNumero !== undefined ? { ordem: ordemNumero } : {}),
      ativo,
      exercicios: exercicios.map((item, indice) => ({ ...item, ordem: indice + 1 })),
    };

    setSalvando(true);
    try {
      if (modoAtual === 'editar' && treinoId) {
        await atualizarTreino(treinoId, dados);
      } else {
        await criarTreino(dados);
      }
      setModificado(false);
      setSucessoAberto(true);
    } catch (erroCapturado) {
      setErro(
        erroCapturado instanceof ApiError ? erroCapturado.message : 'Não foi possível salvar o treino. Tente novamente.',
      );
    } finally {
      setSalvando(false);
    }
  }

  function voltarParaLista() {
    navigate('/treinos');
  }

  function tentarSair() {
    if (modificado && !somenteLeitura) {
      setConfirmandoSaida(true);
      return;
    }
    voltarParaLista();
  }

  if (selecionandoExercicios) {
    return (
      <SelecaoExerciciosTreino
        exerciciosDisponiveis={exerciciosDisponiveis}
        categorias={categorias}
        idsJaVinculados={exercicios.map((e) => e.exercicioId)}
        onVoltar={() => setSelecionandoExercicios(false)}
        onConfirmar={adicionarExercicios}
      />
    );
  }

  if (carregandoDetalhe) {
    return <p>Carregando...</p>;
  }

  if (erroCarregamento) {
    return (
      <div>
        <p className="pagina__erro">{erroCarregamento}</p>
        <button type="button" className="botao botao--contorno" onClick={voltarParaLista}>
          Voltar para a lista
        </button>
      </div>
    );
  }

  const titulo = modoAtual === 'criar' ? 'Novo Treino' : nome || (somenteLeitura ? 'Visualizar Treino' : 'Editar Treino');

  return (
    <>
      <form onSubmit={handleSubmit} className="treino-formulario">
        <div className="pagina__cabecalho">
          <h1>{titulo}</h1>
          <div className="pagina__acoes">
            {somenteLeitura ? (
              <>
                <button type="button" className="botao botao--contorno" onClick={voltarParaLista}>
                  Voltar
                </button>
                <button
                  type="button"
                  className="botao botao--primario"
                  onClick={() => navigate(`/treinos/${treinoId}/editar`)}
                >
                  Editar Treino
                </button>
              </>
            ) : (
              <>
                <button type="button" className="botao botao--contorno" onClick={tentarSair} disabled={salvando}>
                  Cancelar
                </button>
                <button type="submit" className="botao botao--primario" disabled={salvando}>
                  {salvando ? 'Salvando...' : 'Salvar Treino'}
                </button>
              </>
            )}
          </div>
        </div>

        {erro ? <p className="pagina__erro">{erro}</p> : null}

        {estruturaBloqueada ? (
          <p className="treino-formulario__aviso-uso">
            Este treino já foi realizado por participantes. Para preservar o histórico, só é possível alterar
            o nome, a instrução e se ele está ativo. Para mudar fase, nível, semanas, ordem ou exercícios,
            inative este treino e cadastre um novo.
          </p>
        ) : null}

        <div className="treino-formulario__grade">
          <div className="cartao">
            <h3>Informações Gerais</h3>

            <label className="campo">
              Nome do Treino
              <input
                type="text"
                value={nome}
                onChange={(e) => {
                  setNome(e.target.value);
                  marcarModificado();
                }}
                placeholder="Ex: Fortalecimento Membros Superiores"
                disabled={somenteLeitura}
                required
              />
            </label>

            <label className="campo">
              Instrução de Uso de Materiais
              <textarea
                value={instrucao}
                onChange={(e) => {
                  setInstrucao(e.target.value);
                  marcarModificado();
                }}
                placeholder="Ex: Você deve usar tais materiais para esse treino..."
                disabled={somenteLeitura}
                required
              />
            </label>

            <div className="formulario__linha-dupla">
              <label className="campo">
                Fase
                <select
                  value={fase}
                  onChange={(e) => {
                    setFase(e.target.value as FaseTreino);
                    marcarModificado();
                  }}
                  disabled={estruturaSomenteLeitura}
                >
                  <option value="Iniciante">Iniciante</option>
                  <option value="Intermediário">Intermediário</option>
                  <option value="Avançado">Avançado</option>
                </select>
              </label>
              <label className="campo">
                Nível
                <select
                  value={nivel}
                  onChange={(e) => {
                    setNivel(Number(e.target.value) as NivelTreino);
                    marcarModificado();
                  }}
                  disabled={estruturaSomenteLeitura}
                >
                  {NIVEIS.map((valor) => (
                    <option key={valor} value={valor}>
                      {valor}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div className="cartao">
            <h3>Parâmetros</h3>
            <label className="campo">
              Quantidade de Semanas
              <div className="formulario__campo-com-unidade">
                <input
                  type="number"
                  min={1}
                  value={quantidadeSemanas}
                  onChange={(e) => {
                    setQuantidadeSemanas(Number(e.target.value));
                    marcarModificado();
                  }}
                  disabled={estruturaSomenteLeitura}
                  required
                />
                <span>Semanas</span>
              </div>
            </label>
            <label className="campo">
              Ordem na sequência (fase + nível)
              <input
                type="number"
                min={1}
                value={ordem}
                onChange={(e) => {
                  setOrdem(e.target.value);
                  marcarModificado();
                }}
                placeholder={modoAtual === 'criar' ? 'Automática se vazio' : undefined}
                disabled={estruturaSomenteLeitura}
                title="Define a sequência A→B→C no app. Ao concluir o último, o participante volta ao primeiro."
              />
            </label>
            <label className="campo campo--checkbox">
              <input
                type="checkbox"
                checked={ativo}
                onChange={(e) => {
                  setAtivo(e.target.checked);
                  marcarModificado();
                }}
                disabled={somenteLeitura}
              />
              Treino ativo (disponível no app)
            </label>
            <div className="formulario__duracao">
              <span>Duração Estimada</span>
              <strong>⏱ {duracaoExibida} min</strong>
            </div>
          </div>
        </div>

        <div className="cartao">
          <div className="formulario__secao-cabecalho">
            <h3>Exercícios Selecionados</h3>
            {!estruturaSomenteLeitura ? (
              <button type="button" className="botao botao--contorno" onClick={() => setSelecionandoExercicios(true)}>
                + Adicionar Exercício
              </button>
            ) : null}
          </div>

          {!estruturaSomenteLeitura && exercicios.length > 1 && selecionadosLote.size === 0 ? (
            <p className="edicao-lote__dica">
              Marque os exercícios na primeira coluna para alterar séries, tempos e velocidade de vários ao mesmo tempo.
            </p>
          ) : null}

          {!estruturaSomenteLeitura && selecionadosLote.size > 0 ? (
            <div
              className="edicao-lote"
              role="group"
              aria-label="Editar exercícios selecionados"
              onKeyDown={(evento) => {
                // Enter aqui aplica o lote em vez de enviar (salvar) o formulário do treino.
                if (evento.key === 'Enter') {
                  evento.preventDefault();
                  if (algumCampoLotePreenchido) aplicarEdicaoLote();
                }
              }}
            >
              <div className="edicao-lote__cabecalho">
                <strong>
                  {selecionadosLote.size === 1
                    ? '1 exercício selecionado'
                    : `${selecionadosLote.size} exercícios selecionados`}
                </strong>
                <span>Preencha só o que quer alterar. Campos vazios mantêm o valor atual.</span>
              </div>

              <div className="edicao-lote__campos">
                <label className="edicao-lote__campo">
                  Séries
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="Manter"
                    value={camposLote.series}
                    onChange={(e) => atualizarCampoLote('series', apenasDigitos(e.target.value))}
                  />
                </label>
                <label className="edicao-lote__campo">
                  Tempo de Série (s)
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="Manter"
                    value={camposLote.tempoSerie}
                    onChange={(e) => atualizarCampoLote('tempoSerie', apenasDigitos(e.target.value))}
                  />
                </label>
                <label className="edicao-lote__campo">
                  Descanso entre Séries (s)
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="Manter"
                    value={camposLote.descanso}
                    onChange={(e) => atualizarCampoLote('descanso', apenasDigitos(e.target.value))}
                  />
                </label>
                <label className="edicao-lote__campo">
                  Descanso entre Exercícios (s)
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="Manter"
                    value={camposLote.descansoTransicao}
                    onChange={(e) => atualizarCampoLote('descansoTransicao', apenasDigitos(e.target.value))}
                  />
                </label>
                <label className="edicao-lote__campo">
                  Velocidade de Execução
                  <select
                    value={camposLote.velocidade}
                    onChange={(e) => atualizarCampoLote('velocidade', e.target.value)}
                  >
                    <option value="">Manter</option>
                    {VELOCIDADES_EXECUCAO.map((opcao) => (
                      <option key={opcao.valor} value={opcao.valor}>
                        {opcao.rotulo}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {erroLote ? <p className="pagina__erro edicao-lote__erro">{erroLote}</p> : null}

              <div className="edicao-lote__acoes">
                <button type="button" className="botao botao--contorno" onClick={cancelarEdicaoLote}>
                  Cancelar
                </button>
                <button
                  type="button"
                  className="botao botao--primario"
                  onClick={aplicarEdicaoLote}
                  disabled={!algumCampoLotePreenchido}
                >
                  Aplicar aos selecionados
                </button>
              </div>
            </div>
          ) : null}

          {exerciciosDetalhados.length === 0 ? (
            <p className="exercicios-selecionados__vazio">Nenhum exercício adicionado ainda.</p>
          ) : (
            <div className="tabela-wrapper">
              <table className="tabela">
                <thead>
                  <tr>
                    {!estruturaSomenteLeitura ? (
                      <th className="tabela__coluna-checkbox">
                        <input
                          type="checkbox"
                          className="tabela__checkbox"
                          checked={todosSelecionadosLote}
                          ref={(elemento) => {
                            if (elemento) elemento.indeterminate = algunsSelecionadosLote;
                          }}
                          onChange={alternarTodosLote}
                          aria-label="Selecionar todos os exercícios para edição em lote"
                          title="Selecionar todos"
                        />
                      </th>
                    ) : null}
                    <th>Exercício</th>
                    <th>Categoria</th>
                    <th className="tabela__coluna-centralizada">Séries</th>
                    <th className="tabela__coluna-centralizada">Tempo de Série</th>
                    <th className="tabela__coluna-centralizada">Tempo de Descanso entre Séries</th>
                    <th className="tabela__coluna-centralizada">Velocidade de Execução</th>
                    {!estruturaSomenteLeitura ? <th>Ações</th> : null}
                  </tr>
                </thead>
                <tbody>
                  {exerciciosDetalhados.map((exercicio, indice) => (
                    <React.Fragment key={exercicio.exercicioId}>
                      <tr
                        className={
                          selecionadosLote.has(exercicio.exercicioId) ? 'tabela__linha--selecionada' : undefined
                        }
                      >
                        {!estruturaSomenteLeitura ? (
                          <td className="tabela__coluna-checkbox">
                            <input
                              type="checkbox"
                              className="tabela__checkbox"
                              checked={selecionadosLote.has(exercicio.exercicioId)}
                              onChange={() => alternarSelecaoLote(exercicio.exercicioId)}
                              aria-label={`Selecionar ${exercicio.nome} para edição em lote`}
                            />
                          </td>
                        ) : null}
                        <td>{exercicio.nome}</td>
                        <td>
                          <span className="badge-categoria">{exercicio.categoria}</span>
                        </td>
                        <td className="tabela__coluna-centralizada">
                          <input
                            type="text"
                            inputMode="numeric"
                            autoComplete="off"
                            className="tabela__input-numero"
                            value={exercicio.series}
                            onChange={(e) => atualizarSeries(exercicio.exercicioId, Number(apenasDigitos(e.target.value)))}
                            aria-label={`Séries de ${exercicio.nome}`}
                            disabled={estruturaSomenteLeitura}
                          />
                        </td>
                        <td className="tabela__coluna-centralizada">
                          <input
                            type="text"
                            inputMode="numeric"
                            autoComplete="off"
                            className="tabela__input-numero"
                            value={exercicio.tempoSerieSegundos}
                            onChange={(e) => atualizarTemposerieExercicio(exercicio.exercicioId, Number(apenasDigitos(e.target.value)))}
                            aria-label={`Tempo de série de ${exercicio.nome}`}
                            disabled={estruturaSomenteLeitura}
                          />
                        </td>
                        <td className="tabela__coluna-centralizada">
                          <input
                            type="text"
                            inputMode="numeric"
                            autoComplete="off"
                            className="tabela__input-numero"
                            value={exercicio.descansoSegundos}
                            onChange={(e) => atualizarDescansoExercicio(exercicio.exercicioId, Number(apenasDigitos(e.target.value)))}
                            aria-label={`Tempo de descanso entre séries de ${exercicio.nome}`}
                            disabled={estruturaSomenteLeitura}
                          />
                        </td>
                        <td className="tabela__coluna-centralizada">
                          <select
                            className="tabela__select"
                            value={exercicio.velocidadeExecucao}
                            onChange={(e) => atualizarVelocidadeExecucao(exercicio.exercicioId, Number(e.target.value))}
                            aria-label={`Velocidade de execução do vídeo de ${exercicio.nome}`}
                            title="Velocidade em que o vídeo será exibido ao participante no app"
                            disabled={estruturaSomenteLeitura}
                          >
                            {/* Mantém visível um valor salvo que não esteja entre as opções padrão. */}
                            {!VELOCIDADES_EXECUCAO.some((opcao) => opcao.valor === exercicio.velocidadeExecucao) ? (
                              <option value={exercicio.velocidadeExecucao}>
                                {String(exercicio.velocidadeExecucao).replace('.', ',')}x
                              </option>
                            ) : null}
                            {VELOCIDADES_EXECUCAO.map((opcao) => (
                              <option key={opcao.valor} value={opcao.valor}>
                                {opcao.rotulo}
                              </option>
                            ))}
                          </select>
                        </td>
                        {!estruturaSomenteLeitura ? (
                          <td>
                            {/* O flex fica num div: aplicado direto no <td> ele quebra o alinhamento da linha. */}
                            <div className="tabela__acoes">
                              <button
                                type="button"
                                onClick={() => moverExercicio(exercicio.exercicioId, -1)}
                                disabled={indice === 0}
                                aria-label={`Subir ${exercicio.nome} na ordem`}
                                title="Subir na ordem"
                              >
                                ↑
                              </button>
                              <button
                                type="button"
                                onClick={() => moverExercicio(exercicio.exercicioId, 1)}
                                disabled={indice === exerciciosDetalhados.length - 1}
                                aria-label={`Descer ${exercicio.nome} na ordem`}
                                title="Descer na ordem"
                              >
                                ↓
                              </button>
                              <button
                                type="button"
                                onClick={() => removerExercicio(exercicio.exercicioId)}
                                aria-label={`Remover ${exercicio.nome}`}
                              >
                                <IconeLixeira />
                              </button>
                            </div>
                          </td>
                        ) : null}
                      </tr>

                      {indice < exerciciosDetalhados.length - 1 ? (
                        <tr className="tabela__linha-transicao">
                          <td colSpan={estruturaSomenteLeitura ? 3 : 4}>
                            <span className="transicao-exercicios__rotulo">⏱ Descanso entre exercícios</span>
                          </td>
                          <td className="tabela__coluna-centralizada">
                            <input
                              type="text"
                              inputMode="numeric"
                              autoComplete="off"
                              className="tabela__input-numero"
                              value={exercicio.descansoTransicaoSegundos}
                              onChange={(e) => atualizarDescansoTransicao(exercicio.exercicioId, Number(apenasDigitos(e.target.value)))}
                              aria-label={`Descanso após ${exercicio.nome}`}
                              disabled={estruturaSomenteLeitura}
                            />
                          </td>
                          <td colSpan={estruturaSomenteLeitura ? 2 : 3}></td>
                        </tr>
                      ) : null}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </form>

      {confirmandoSaida ? (
        <ModalConfirmacaoSaida onVoltar={() => setConfirmandoSaida(false)} onSair={voltarParaLista} />
      ) : null}

      {sucessoAberto ? (
        <ModalSucessoTreino
          mensagem="As informações foram salvas com sucesso no sistema."
          onFechar={voltarParaLista}
        />
      ) : null}
    </>
  );
}

/**
 * Preview client-side da duração (o valor definitivo vem do backend após
 * criar/atualizar/obterPorId — POST e PUT recalculam duracaoEstimadaMinutos),
 * espelhando a fórmula de calcularDuracaoEstimadaMinutos em
 * exercicios-app-backend/src/utils/treino.ts.
 */
function calcularDuracaoPreview(exercicios: ExercicioVinculado[]): number {
  if (exercicios.length === 0) return 0;
  const totalSegundos = exercicios.reduce((acumulado, exercicio, indice) => {
    const tempoExecucaoSegundos = exercicio.series * exercicio.tempoSerieSegundos;
    const descansoProprioSegundos = exercicio.descansoSegundos * Math.max(exercicio.series - 1, 0);
    const ehUltimoExercicio = indice === exercicios.length - 1;
    const descansoTransicaoSegundos = ehUltimoExercicio ? 0 : exercicio.descansoTransicaoSegundos;
    return acumulado + tempoExecucaoSegundos + descansoProprioSegundos + descansoTransicaoSegundos;
  }, 0);
  return Math.max(1, Math.ceil(totalSegundos / 60));
}
