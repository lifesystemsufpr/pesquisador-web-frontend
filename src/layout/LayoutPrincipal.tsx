import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';

import { obterSessao } from '../api/autenticacao';
import { Sidebar } from './Sidebar';

export function LayoutPrincipal() {
  const location = useLocation();
  const usuario = obterSessao();

  // Sem sessão, qualquer página interna leva ao login, que devolve para cá depois de entrar.
  if (!usuario) {
    return <Navigate to="/login" replace state={{ origem: location.pathname + location.search }} />;
  }

  // Pesquisador e administrador podem usar a área de protocolos (treinos, exercícios etc.).
  if (usuario.tipo !== 'PESQUISADOR' && usuario.tipo !== 'ADMIN') {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="layout">
      <Sidebar usuario={usuario} />
      <div className="layout__conteudo">
        {usuario.tipo === 'ADMIN' ? (
          <div className="layout__barra-admin">
            <Link to="/admin" className="layout__voltar-admin">
              ← Voltar para Área do Administrador
            </Link>
          </div>
        ) : null}
        <main className="layout__pagina">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
