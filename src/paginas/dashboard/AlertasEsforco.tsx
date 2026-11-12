import { useState } from 'react';

import { IconeAlerta, IconeFechar, IconeTendencia, IconeUsuarios } from '../../componentes/icones';
import { Modal } from '../../componentes/Modal';
import { CartaoPainel } from './CartaoPainel';
import { formatarInteiro } from './formatadores';
import { ROTULO_FAIXA_ESFORCO } from './dashboard.types';
import type { AlertaEsforco, FaixaEsforco, GrupoIntensidade } from './dashboard.types';

/**
 * Card "Alertas de esforço" — sem CRUD: as 3 faixas de intensidade (Leve/Moderada/
 * Vigorosa), a quantidade de pessoas em cada uma e a faixa mais respondida no
 * período vêm prontas do backend (`GET /dashboard`), calculadas em código a partir
 * das respostas de percepção de esforço. O pesquisador só visualiza; não há
 * cadastro/edição de regra aqui.
 */

const TOM_POR_FAIXA: Record<FaixaEsforco, 'informativo' | 'atencao' | 'critico'> = {
  leve: 'informativo',
  moderada: 'atencao',
  vigorosa: 'critico',
};

const DESCRICAO_POR_FAIXA: Record<FaixaEsforco, string> = {
  leve: 'Esforço abaixo do esperado para a fase — pode indicar treino fácil demais.',
  moderada: 'Esforço dentro da faixa intermediária de intensidade.',
  vigorosa: 'Esforço alto — atenção a risco de lesão ou desistência.',
};

export function AlertasEsforco({ dados }: { dados: AlertaEsforco }) {
  const [grupoAberto, setGrupoAberto] = useState<GrupoIntensidade | null>(null);

  return (
    <>
      <CartaoPainel
        titulo="Alertas de esforço"
        className="painel-alertas"
        acao={
          <span className="painel-cartao__nota">
            {dados.totalRespostas === 0
              ? 'Sem respostas no período'
              : `${formatarInteiro(dados.totalRespostas)} ${dados.totalRespostas === 1 ? 'resposta' : 'respostas'} no período`}
          </span>
        }
      >
        {dados.totalRespostas === 0 ? (
          <p className="painel-alertas__vazio">
            Nenhuma sessão com percepção de esforço registrada no período selecionado.
          </p>
        ) : (
          <>
            {dados.faixaMaisRespondida ? (
              <p className="painel-alerta-destaque">
                <IconeTendencia className="painel-alerta-destaque__icone" aria-hidden="true" />
                Faixa de intensidade mais respondida no período:{' '}
                <strong>{ROTULO_FAIXA_ESFORCO[dados.faixaMaisRespondida]}</strong>
              </p>
            ) : null}

            <ul className="painel-alertas__lista">
              {dados.porIntensidade.map((grupo) => {
                const tom = TOM_POR_FAIXA[grupo.nivel];
                const Icone = tom === 'critico' ? IconeAlerta : IconeTendencia;
                const quantidade = grupo.participantes.length;

                return (
                  <li key={grupo.nivel} className={`painel-alerta painel-alerta--${tom}`}>
                    <div className="painel-alerta__linha">
                      <button
                        type="button"
                        className="painel-alerta__botao"
                        onClick={() => (quantidade > 0 ? setGrupoAberto(grupo) : undefined)}
                        disabled={quantidade === 0}
                        aria-haspopup="dialog"
                      >
                        <Icone className="painel-alerta__icone" aria-hidden="true" />
                        <div className="painel-alerta__texto">
                          <strong className="painel-alerta__titulo">
                            {formatarInteiro(quantidade)} {quantidade === 1 ? 'pessoa' : 'pessoas'} em{' '}
                            {ROTULO_FAIXA_ESFORCO[grupo.nivel].toLowerCase()}
                          </strong>
                          <p className="painel-alerta__descricao">{DESCRICAO_POR_FAIXA[grupo.nivel]}</p>
                        </div>
                        <IconeUsuarios className="painel-alerta__icone-pessoas" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </CartaoPainel>

      {grupoAberto ? (
        <Modal onFechar={() => setGrupoAberto(null)} largura={420}>
          <div className="modal__cabecalho">
            <h2 className="modal__titulo">
              {formatarInteiro(grupoAberto.participantes.length)}{' '}
              {grupoAberto.participantes.length === 1 ? 'pessoa' : 'pessoas'} —{' '}
              {ROTULO_FAIXA_ESFORCO[grupoAberto.nivel]}
            </h2>
            <button
              type="button"
              className="modal__fechar"
              onClick={() => setGrupoAberto(null)}
              aria-label="Fechar"
            >
              <IconeFechar />
            </button>
          </div>

          <div className="modal__corpo">
            <p className="painel-alerta-modal__descricao">
              <IconeUsuarios className="painel-alerta-modal__icone-titulo" aria-hidden="true" />
              Participantes com percepção de esforço {ROTULO_FAIXA_ESFORCO[grupoAberto.nivel].toLowerCase()} no
              período selecionado:
            </p>
            <ul className="painel-alerta-modal__lista">
              {grupoAberto.participantes.map((participante) => (
                <li key={participante.participanteId}>
                  <IconeUsuarios className="painel-alerta-modal__icone" aria-hidden="true" />
                  {participante.nome}
                </li>
              ))}
            </ul>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
