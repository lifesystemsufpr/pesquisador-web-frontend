import React from 'react';

import { ApiError } from '../../api/client';
import { atualizarExercicio, criarExercicio } from '../../api/exercicios';
import { IconeFechar } from '../../componentes/icones';
import { Modal } from '../../componentes/Modal';
import { CampoUploadVideo } from './CampoUploadVideo';
import { ModalConfirmacaoSaida } from './ModalConfirmacaoSaida';
import type { Categoria, Exercicio } from '../../types/api';

type ModalFormularioExercicioProps = {
  exercicio?: Exercicio;
  categorias: Categoria[];
  onFechar: () => void;
  onSalvo: (exercicio: Exercicio) => void;
};

export function ModalFormularioExercicio({
  exercicio,
  categorias,
  onFechar,
  onSalvo,
}: ModalFormularioExercicioProps) {
  const editando = Boolean(exercicio);
  const [nome, setNome] = React.useState(exercicio?.nome ?? '');
  const [categoriaId, setCategoriaId] = React.useState(exercicio?.categoriaId ?? categorias[0]?.id ?? 0);
  const [videoFeminino, setVideoFeminino] = React.useState<File | null>(null);
  const [videoMasculino, setVideoMasculino] = React.useState<File | null>(null);
  const [ativo, setAtivo] = React.useState(exercicio?.ativo ?? true);
  const [tentouSalvar, setTentouSalvar] = React.useState(false);
  const [modificado, setModificado] = React.useState(false);
  const [confirmandoSaida, setConfirmandoSaida] = React.useState(false);
  const [salvando, setSalvando] = React.useState(false);
  const [erro, setErro] = React.useState<string | null>(null);

  // No cadastro os dois vídeos são obrigatórios; na edição, o que não for trocado continua o mesmo.
  const faltaFeminino = !videoFeminino && !exercicio;
  const faltaMasculino = !videoMasculino && !exercicio;

  const handleSubmit = async (evento: React.FormEvent) => {
    evento.preventDefault();
    setErro(null);

    if (!categorias.some((categoria) => categoria.id === Number(categoriaId))) {
      setErro('Selecione uma categoria válida.');
      return;
    }

    if (faltaFeminino || faltaMasculino) {
      setTentouSalvar(true);
      const faltando = [faltaFeminino ? 'avatar feminino' : null, faltaMasculino ? 'avatar masculino' : null].filter(Boolean);
      setErro(`Envie o vídeo do ${faltando.join(' e do ')}. Os dois vídeos são obrigatórios.`);
      return;
    }

    setSalvando(true);
    try {
      const dados = {
        nome,
        categoriaId: Number(categoriaId),
        ...(videoFeminino ? { videoFeminino } : {}),
        ...(videoMasculino ? { videoMasculino } : {}),
        ...(exercicio ? { ativo } : {}),
      };
      const resultado = exercicio
        ? await atualizarExercicio(exercicio.id, dados)
        : await criarExercicio({ ...dados, videoFeminino: videoFeminino!, videoMasculino: videoMasculino! });
      onSalvo(resultado);
      onFechar();
    } catch (erroCapturado) {
      setErro(erroCapturado instanceof ApiError ? erroCapturado.message : 'Não foi possível salvar o exercício.');
    } finally {
      setSalvando(false);
    }
  };

  const tentarFechar = () => {
    if (modificado) {
      setConfirmandoSaida(true);
      return;
    }
    onFechar();
  };

  return (
    <>
      <Modal onFechar={tentarFechar} largura={620}>
        <form onSubmit={handleSubmit}>
        <div className="modal__cabecalho">
          <h2 className="modal__titulo">{editando ? 'Editar Exercício' : 'Cadastrar Novo Exercício'}</h2>
          <button type="button" className="modal__fechar" onClick={tentarFechar} aria-label="Fechar">
            <IconeFechar />
          </button>
        </div>

        <div className="modal__corpo modal__corpo--grade">
          <label className="campo">
            Nome do Exercício
            <input
              type="text"
              value={nome}
              onChange={(evento) => {
                setNome(evento.target.value);
                setModificado(true);
              }}
              placeholder="Ex: Alongamento de Panturrilha"
              autoFocus
              required
            />
          </label>

          <label className="campo">
            Categoria
            <select
              value={categoriaId}
              onChange={(evento) => {
                setCategoriaId(Number(evento.target.value));
                setModificado(true);
              }}
              required
            >
              {categorias.map((categoria) => (
                <option key={categoria.id} value={categoria.id}>
                  {categoria.nome}
                </option>
              ))}
            </select>
          </label>

          <div className="campo">
            Vídeos da Execução
            <span className="campo__dica">
              {editando
                ? 'Envie um novo arquivo só para o vídeo que quiser trocar; o outro continua o mesmo.'
                : 'Os dois vídeos são obrigatórios. No app, o participante vê o vídeo do avatar que escolheu.'}
            </span>
            <div className="upload-avatares">
              <CampoUploadVideo
                rotulo="Avatar feminino"
                arquivo={videoFeminino}
                jaCadastrado={Boolean(exercicio)}
                comErro={tentouSalvar && faltaFeminino}
                onSelecionar={(arquivo) => {
                  setVideoFeminino(arquivo);
                  setModificado(true);
                }}
              />
              <CampoUploadVideo
                rotulo="Avatar masculino"
                arquivo={videoMasculino}
                jaCadastrado={Boolean(exercicio)}
                comErro={tentouSalvar && faltaMasculino}
                onSelecionar={(arquivo) => {
                  setVideoMasculino(arquivo);
                  setModificado(true);
                }}
              />
            </div>
          </div>

          {editando ? (
            <label className="campo campo--checkbox">
              <input
                type="checkbox"
                checked={ativo}
                onChange={(evento) => {
                  setAtivo(evento.target.checked);
                  setModificado(true);
                }}
              />
              Exercício ativo (disponível para novos treinos)
            </label>
          ) : null}
          {editando && !ativo ? (
            <span className="campo__dica">
              Inativo, o exercício sai da seleção de novos treinos, mas continua nos treinos que já o usam e no
              histórico das sessões.
            </span>
          ) : null}

          {erro ? <p className="pagina__erro">{erro}</p> : null}
        </div>

        <div className="modal__rodape">
          <button type="button" className="botao botao--contorno" onClick={tentarFechar}>
            Cancelar
          </button>
          <button type="submit" className="botao botao--primario" disabled={salvando}>
            {salvando ? 'Salvando...' : editando ? 'Salvar Alterações' : 'Cadastrar'}
          </button>
        </div>
        </form>
      </Modal>

      {confirmandoSaida ? (
        <ModalConfirmacaoSaida onVoltar={() => setConfirmandoSaida(false)} onSair={onFechar} />
      ) : null}
    </>
  );
}
