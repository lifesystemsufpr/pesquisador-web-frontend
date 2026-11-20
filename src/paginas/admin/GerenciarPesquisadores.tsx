import React from 'react';
import { Link } from 'react-router-dom';

import { obterSessao } from '../../api/autenticacao';
import { ApiError } from '../../api/client';
import { listarPesquisadores } from '../../api/pesquisadores';
import { IconeBusca, IconePlus } from '../../componentes/icones';
import type { PesquisadorResumo } from '../../types/api';
import { ModalExcluirPesquisador } from './ModalExcluirPesquisador';

export function GerenciarPesquisadores() {
  const sessao = obterSessao();
  const [pesquisadores, setPesquisadores] = React.useState<PesquisadorResumo[] | null>(null);
  const [erro, setErro] = React.useState<string | null>(null);
  const [busca, setBusca] = React.useState('');
  const [paraExcluir, setParaExcluir] = React.useState<PesquisadorResumo | null>(null);

  const carregar = React.useCallback(() => {
    listarPesquisadores()
      .then((lista) => {
        setPesquisadores(lista);
        setErro(null);
      })
      .catch((erroCapturado) => {
        setPesquisadores(null);
        setErro(
          erroCapturado instanceof ApiError
            ? erroCapturado.message
            : 'Não foi possível carregar os pesquisadores.',
        );
      });
  }, []);

  React.useEffect(() => {
    carregar();
  }, [carregar]);

  const termo = busca.trim().toLowerCase();
  const filtrados =
    pesquisadores?.filter((pesquisador) => {
      if (!termo) return true;
      return (
        pesquisador.nome.toLowerCase().includes(termo) || pesquisador.email.toLowerCase().includes(termo)
      );
    }) ?? [];

  return (
    <div className="admin-gestao">
      <Link to="/admin" className="admin__voltar">
        ← Voltar ao início
      </Link>

      <div className="pagina__cabecalho">
        <h1 className="admin__titulo">Gerenciar Pesquisadores</h1>
        <Link to="/admin/pesquisadores/novo" className="botao botao--primario">
          <IconePlus /> Novo pesquisador
        </Link>
      </div>

      <div className="busca">
        <IconeBusca className="busca__icone" />
        <input
          type="text"
          placeholder="Buscar por nome ou email..."
          value={busca}
          onChange={(evento) => setBusca(evento.target.value)}
        />
      </div>

      {erro ? <p className="pagina__erro">{erro}</p> : null}
      {!erro && pesquisadores === null ? <p>Carregando...</p> : null}
      {pesquisadores && filtrados.length === 0 ? (
        <p className="pagina__texto-secundario">
          {termo ? 'Nenhum pesquisador encontrado para esta busca.' : 'Nenhum pesquisador cadastrado.'}
        </p>
      ) : null}

      {filtrados.length > 0 ? (
        <div className="cartao">
          <ul className="admin-lista">
            {filtrados.map((pesquisador) => {
              const ehProprioUsuario = sessao?.usuarioId === pesquisador.usuarioId;
              return (
                <li key={pesquisador.pesquisadorId} className="admin-lista__item">
                  <div className="admin-lista__dados">
                    <span className="admin-lista__nome">{pesquisador.nome}</span>
                    <span className="admin-lista__meta">{pesquisador.email}</span>
                  </div>
                  <div className="admin-lista__acoes">
                    <Link
                      to={`/admin/pesquisadores/${pesquisador.pesquisadorId}/editar`}
                      className="botao botao--contorno"
                      state={{ pesquisador }}
                    >
                      Editar
                    </Link>
                    <button
                      type="button"
                      className="botao botao--perigo"
                      onClick={() => setParaExcluir(pesquisador)}
                      disabled={ehProprioUsuario}
                      title={ehProprioUsuario ? 'Você não pode excluir a própria conta' : 'Excluir'}
                    >
                      Excluir
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      {paraExcluir ? (
        <ModalExcluirPesquisador
          pesquisador={paraExcluir}
          onFechar={() => setParaExcluir(null)}
          onExcluido={carregar}
        />
      ) : null}
    </div>
  );
}
