import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { obterSessao, rotaInicial } from '../api/autenticacao';
import { Sidebar } from './Sidebar';

export function LayoutPrincipal() {
  const location = useLocation();
  const usuario = obterSessao();

  // Sem sessão, qualquer página interna leva ao login, que devolve para cá depois de entrar.
  if (!usuario) {
    return <Navigate to="/login" replace state={{ origem: location.pathname + location.search }} />;
  }

  // Estas telas são do pesquisador; o administrador tem a área própria.
  if (usuario.tipo !== 'PESQUISADOR') {
    return <Navigate to={rotaInicial(usuario)} replace />;
  }

  return (
    <div className="layout">
      <Sidebar pesquisador={usuario} />
      <div className="layout__conteudo">
        <main className="layout__pagina">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
