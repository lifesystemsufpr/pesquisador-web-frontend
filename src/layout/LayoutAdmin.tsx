import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';

import { encerrarSessao, obterSessao, rotaInicial } from '../api/autenticacao';
import { IconeSair } from './icones';

export function LayoutAdmin() {
  const location = useLocation();
  const navigate = useNavigate();
  const usuario = obterSessao();

  if (!usuario) {
    return <Navigate to="/login" replace state={{ origem: location.pathname + location.search }} />;
  }

  // Área exclusiva do administrador; o pesquisador volta para as telas dele.
  if (usuario.tipo !== 'ADMIN') {
    return <Navigate to={rotaInicial(usuario)} replace />;
  }

  const handleSair = () => {
    encerrarSessao();
    navigate('/login', { replace: true });
  };

  return (
    <div className="admin">
      <header className="admin__topo">
        <Link to="/admin" className="admin__marca">
          Área do Administrador
        </Link>

        <div className="admin__usuario">
          <div className="admin__usuario-dados">
            <span className="admin__usuario-nome">{usuario.nome}</span>
            <span className="admin__usuario-email">{usuario.email}</span>
          </div>
          <button type="button" className="admin__sair" onClick={handleSair} aria-label="Sair" title="Sair">
            <IconeSair />
          </button>
        </div>
      </header>

      <main className="admin__pagina">
        <Outlet />
      </main>
    </div>
  );
}
