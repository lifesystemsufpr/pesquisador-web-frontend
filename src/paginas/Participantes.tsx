import React from 'react';

import { ApiError } from '../api/client';
import { listarParticipantes } from '../api/participantes';
import type { ParticipanteResumo } from '../types/api';

export function Participantes() {
  const [participantes, setParticipantes] = React.useState<ParticipanteResumo[] | null>(null);
  const [erro, setErro] = React.useState<string | null>(null);

  React.useEffect(() => {
    let ativo = true;

    listarParticipantes()
      .then((lista) => {
        if (ativo) {
          setParticipantes(lista);
          setErro(null);
        }
      })
      .catch((erroCapturado) => {
        if (ativo) {
          setParticipantes(null);
          setErro(
            erroCapturado instanceof ApiError
              ? erroCapturado.message
              : 'Não foi possível carregar os participantes.',
          );
        }
      });

    return () => {
      ativo = false;
    };
  }, []);

  return (
    <div>
      <div className="pagina__cabecalho">
        <h1>Participantes</h1>
      </div>

      {erro ? <p className="pagina__erro">{erro}</p> : null}
      {!erro && participantes === null ? <p>Carregando...</p> : null}
      {participantes && participantes.length === 0 ? (
        <p className="pagina__texto-secundario">Nenhum participante cadastrado.</p>
      ) : null}

      {participantes && participantes.length > 0 ? (
        <div className="cartao">
          <ul className="lista">
            {participantes.map((participante) => (
              <li key={participante.participanteId}>{participante.nome}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
