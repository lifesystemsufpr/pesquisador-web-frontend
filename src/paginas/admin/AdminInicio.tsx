import { Link } from 'react-router-dom';

import { obterSessao } from '../../api/autenticacao';
import { IconePesquisador, IconeTreinos, IconeUsuarios } from '../../layout/icones';

const acoes = [
  {
    rota: '/admin/participantes',
    titulo: 'Gerenciar Participantes',
    descricao:
      'Crie o acesso de um participante ao sistema, visualize todos os participantes cadastrados e edite seus dados.',
    Icone: IconeUsuarios,
  },
  {
    rota: '/admin/pesquisadores',
    titulo: 'Gerenciar Pesquisadores',
    descricao: 'Cadastre e visualize todos os pesquisadores cadastrados e altere seus dados.',
    Icone: IconePesquisador,
  },
  {
    rota: '/dashboard',
    titulo: 'Ver Protocolos de Treino',
    descricao: 'Acesse a área de gestão de treinos, exercícios, categorias e painel de indicadores.',
    Icone: IconeTreinos,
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
