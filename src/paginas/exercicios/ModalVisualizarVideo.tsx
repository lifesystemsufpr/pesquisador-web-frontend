import React from 'react';

import { IconeFechar } from '../../componentes/icones';
import { Modal } from '../../componentes/Modal';
import type { Exercicio, GeneroAvatar } from '../../types/api';

type ModalVisualizarVideoProps = {
  exercicio: Exercicio;
  onFechar: () => void;
};

const OPCOES_AVATAR: { genero: GeneroAvatar; rotulo: string }[] = [
  { genero: 'FEMININO', rotulo: 'Avatar feminino' },
  { genero: 'MASCULINO', rotulo: 'Avatar masculino' },
];

export function ModalVisualizarVideo({ exercicio, onFechar }: ModalVisualizarVideoProps) {
  // O pesquisador confere as duas versões: o participante vê a do avatar que escolheu.
  const [genero, setGenero] = React.useState<GeneroAvatar>('FEMININO');
  const videoUrl = genero === 'MASCULINO' ? exercicio.videoUrlMasculino : exercicio.videoUrlFeminino;

  return (
    <Modal onFechar={onFechar} largura={640}>
      <div className="modal__cabecalho">
        <h2 className="modal__titulo">{exercicio.nome}</h2>
        <button type="button" className="modal__fechar" onClick={onFechar} aria-label="Fechar">
          <IconeFechar />
        </button>
      </div>

      <div className="modal__corpo">
        <div className="seletor-avatar" role="tablist" aria-label="Versão do vídeo">
          {OPCOES_AVATAR.map((opcao) => (
            <button
              key={opcao.genero}
              type="button"
              role="tab"
              aria-selected={genero === opcao.genero}
              className={`seletor-avatar__opcao${genero === opcao.genero ? ' seletor-avatar__opcao--ativa' : ''}`}
              onClick={() => setGenero(opcao.genero)}
            >
              {opcao.rotulo}
            </button>
          ))}
        </div>

        {/* key força o player a recarregar ao trocar de versão. */}
        <video key={videoUrl} className="video-player" src={videoUrl} controls autoPlay />

        {exercicio.instrucao.length > 0 ? (
          <ul className="video-player__instrucoes">
            {exercicio.instrucao.map((linha, indice) => (
              <li key={indice}>{linha}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </Modal>
  );
}
