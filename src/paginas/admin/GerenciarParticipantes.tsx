import React from 'react';
import { Link } from 'react-router-dom';

import { ApiError } from '../../api/client';
import { listarParticipantes } from '../../api/participantes';
import { IconeBusca, IconePlus } from '../../componentes/icones';
import type { ParticipanteResumo } from '../../types/api';
import { formatarCpf } from '../../utils/cpf';
import { rotuloFase } from '../../utils/fase';

export function GerenciarParticipantes() {
  const [participantes, setParticipantes] = React.useState<ParticipanteResumo[] | null>(null);
  const [erro, setErro] = React.useState<string | null>(null);
  const [busca, setBusca] = React.useState('');

  const carregar = React.useCallback(() => {
    listarParticipantes()
      .then((lista) => {
        setParticipantes(lista);
        setErro(null);
      })
      .catch((erroCapturado) => {
        setParticipantes(null);
        setErro(
          erroCapturado instanceof ApiError
            ? erroCapturado.message
            : 'Não foi possível carregar os participantes.',
        );
      });
  }, []);

  React.useEffect(() => {
    carregar();
  }, [carregar]);

  const termo = busca.trim().toLowerCase();
  const filtrados =
    participantes?.filter((participante) => {
      if (!termo) return true;
      return (
        participante.nome.toLowerCase().includes(termo) ||
        participante.email.toLowerCase().includes(termo) ||
        participante.cpf.includes(termo.replace(/\D/g, '')) ||
        formatarCpf(participante.cpf).includes(termo)
      );
    }) ?? [];

  return (
    <div className="admin-gestao">
      <Link to="/admin" className="admin__voltar">
        ← Voltar ao início
      </Link>

      <div className="pagina__cabecalho">
        <h1 className="admin__titulo">Gerenciar Participantes</h1>
        <Link to="/admin/participantes/novo" className="botao botao--primario">
          <IconePlus /> Novo participante
        </Link>
      </div>

      <div className="busca">
        <IconeBusca className="busca__icone" />
        <input
          type="text"
          placeholder="Buscar por nome, email ou CPF..."
          value={busca}
          onChange={(evento) => setBusca(evento.target.value)}
        />
      </div>

      {erro ? <p className="pagina__erro">{erro}</p> : null}
      {!erro && participantes === null ? <p>Carregando...</p> : null}
      {participantes && filtrados.length === 0 ? (
        <p className="pagina__texto-secundario">
          {termo ? 'Nenhum participante encontrado para esta busca.' : 'Nenhum participante cadastrado.'}
        </p>
      ) : null}

      {filtrados.length > 0 ? (
        <div className="cartao">
          <ul className="admin-lista">
            {filtrados.map((participante) => (
              <li key={participante.participanteId} className="admin-lista__item">
                <div className="admin-lista__dados">
                  <span className="admin-lista__nome">{participante.nome}</span>
                  <span className="admin-lista__meta">
                    {participante.email} · CPF {formatarCpf(participante.cpf)} · Fase{' '}
                    {rotuloFase(participante.faseAtual)}
                  </span>
                </div>
                <Link
                  to={`/admin/participantes/${participante.participanteId}/editar`}
                  className="botao botao--contorno"
                  state={{ participante }}
                >
                  Editar
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
