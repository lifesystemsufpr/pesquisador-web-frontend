import React from 'react';

import { ApiError } from '../../api/client';
import { excluirPesquisador } from '../../api/pesquisadores';
import { IconeAlerta } from '../../componentes/icones';
import { Modal } from '../../componentes/Modal';
import type { PesquisadorResumo } from '../../types/api';

type ModalExcluirPesquisadorProps = {
  pesquisador: PesquisadorResumo;
  onFechar: () => void;
  onExcluido: () => void;
};

export function ModalExcluirPesquisador({ pesquisador, onFechar, onExcluido }: ModalExcluirPesquisadorProps) {
  const [excluindo, setExcluindo] = React.useState(false);
  const [erro, setErro] = React.useState<string | null>(null);

  const handleExcluir = async () => {
    setErro(null);
    setExcluindo(true);
    try {
      await excluirPesquisador(pesquisador.pesquisadorId);
      onExcluido();
      onFechar();
    } catch (erroCapturado) {
      setErro(
        erroCapturado instanceof ApiError ? erroCapturado.message : 'Não foi possível excluir o pesquisador.',
      );
      setExcluindo(false);
    }
  };

  return (
    <Modal onFechar={onFechar} largura={420}>
      <div className="modal__confirmacao">
        <div className="modal__icone-alerta">
          <IconeAlerta />
        </div>

        <h2 className="modal__titulo modal__titulo--centro">Excluir pesquisador</h2>
        <p className="modal__texto-centro">
          Deseja excluir o pesquisador <strong>{pesquisador.nome}</strong>? Esta ação não pode ser desfeita.
        </p>

        {erro ? <p className="pagina__erro">{erro}</p> : null}

        <div className="modal__rodape modal__rodape--centro">
          <button type="button" className="botao botao--contorno" onClick={onFechar} disabled={excluindo}>
            Cancelar
          </button>
          <button type="button" className="botao botao--perigo" onClick={handleExcluir} disabled={excluindo}>
            {excluindo ? 'Excluindo...' : 'Excluir'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
