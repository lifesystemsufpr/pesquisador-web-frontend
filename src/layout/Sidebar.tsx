import { NavLink, useNavigate } from 'react-router-dom';

import { encerrarSessao } from '../api/autenticacao';
import { LogoMeraki } from '../componentes/LogoMeraki';
import type { UsuarioLogado } from '../types/api';
import { IconeChevron, IconeSair, IconeTreinos, IconeUsuarios } from './icones';

// Subitens da seção Treinos — ordem fixa do menu do pesquisador.
const subItensTreinos = [
  { rota: '/dashboard', rotulo: 'Painel de indicadores' },
  { rota: '/categorias', rotulo: 'Categorias' },
  { rota: '/exercicios', rotulo: 'Biblioteca de exercícios' },
  { rota: '/treinos', rotulo: 'Planos de treino' },
];

type SidebarProps = {
  usuario: UsuarioLogado;
};

export function Sidebar({ usuario }: SidebarProps) {
  const navigate = useNavigate();

  const handleSair = () => {
    encerrarSessao();
    navigate('/login', { replace: true });
  };

  return (
    <nav className="sidebar">
      <div className="sidebar__logo">
        <LogoMeraki className="sidebar__logo-imagem" tamanho={72} />
      </div>

      <div className="sidebar__rotulo-menu">MENU</div>

      <ul className="sidebar__lista">
        <li>
          <div className="sidebar__link sidebar__link--estatico">
            <IconeTreinos className="sidebar__link-icone" />
            <span className="sidebar__link-rotulo">Treinos</span>
            <IconeChevron className="sidebar__link-chevron sidebar__link-chevron--aberto" />
          </div>

          <ul className="sidebar__sublista">
            {subItensTreinos.map((item) => (
              <li key={item.rota}>
                <NavLink
                  to={item.rota}
                  className={({ isActive }) => `sidebar__sublink${isActive ? ' sidebar__sublink--ativo' : ''}`}
                >
                  {item.rotulo}
                </NavLink>
              </li>
            ))}
          </ul>
        </li>

        <li>
          <NavLink
            to="/participantes"
            className={({ isActive }) => `sidebar__link${isActive ? ' sidebar__link--ativo' : ''}`}
          >
            <IconeUsuarios className="sidebar__link-icone" />
            <span className="sidebar__link-rotulo">Participantes</span>
          </NavLink>
        </li>
      </ul>

      <div className="sidebar__rodape">
        <div className="sidebar__usuario">
          <span className="sidebar__usuario-nome">{usuario.nome}</span>
          <span className="sidebar__usuario-email">{usuario.email}</span>
        </div>
        <button type="button" className="sidebar__sair" onClick={handleSair} aria-label="Sair" title="Sair">
          <IconeSair className="sidebar__link-icone" />
        </button>
      </div>
    </nav>
  );
}
