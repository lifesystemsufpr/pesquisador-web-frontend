import { Link } from 'react-router-dom';

import { obterSessao } from '../../api/autenticacao';
import { IconePesquisador, IconeUsuarios } from '../../layout/icones';

const acoes = [
  {
    rota: '/admin/participantes/novo',
    titulo: 'Cadastrar participante',
    descricao: 'Crie o acesso de um participante ao aplicativo de treinos, com nome, CPF, email e senha.',
    Icone: IconeUsuarios,
  },
  {
    rota: '/admin/pesquisadores/novo',
    titulo: 'Cadastrar pesquisador',
    descricao: 'Crie o acesso de um pesquisador à área web, com nome, email e senha.',
    Icone: IconePesquisador,
  },
];

export function AdminInicio() {
  const nome = obterSessao()?.nome;

  return (
    <div className="admin-inicio">
      <h1 className="admin__titulo">Olá{nome ? `, ${nome}` : ''}</h1>
      <p className="admin__subtitulo">O que você quer fazer hoje?</p>

      <div className="admin-acoes">
        {acoes.map(({ rota, titulo, descricao, Icone }) => (
          <Link key={rota} to={rota} className="admin-acao">
            <span className="admin-acao__icone">
              <Icone />
            </span>
            <span className="admin-acao__titulo">{titulo}</span>
            <span className="admin-acao__descricao">{descricao}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
