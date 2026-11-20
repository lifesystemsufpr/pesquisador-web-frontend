import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import { obterSessao, rotaInicial } from './api/autenticacao';
import { LayoutAdmin } from './layout/LayoutAdmin';
import { LayoutPrincipal } from './layout/LayoutPrincipal';
import { AdminInicio } from './paginas/admin/AdminInicio';
import { CadastroParticipante } from './paginas/admin/CadastroParticipante';
import { CadastroPesquisador } from './paginas/admin/CadastroPesquisador';
import { EditarParticipante } from './paginas/admin/EditarParticipante';
import { EditarPesquisador } from './paginas/admin/EditarPesquisador';
import { GerenciarParticipantes } from './paginas/admin/GerenciarParticipantes';
import { GerenciarPesquisadores } from './paginas/admin/GerenciarPesquisadores';
import { Categorias } from './paginas/Categorias';
import { Dashboard } from './paginas/Dashboard';
import { EsqueciSenha } from './paginas/EsqueciSenha';
import { Exercicios } from './paginas/Exercicios';
import { Login } from './paginas/Login';
import { Participantes } from './paginas/Participantes';
import { Treinos } from './paginas/Treinos';
import { TreinoFormulario } from './paginas/treinos/TreinoFormulario';

// Leva cada perfil para a sua tela inicial (ou ao login, sem sessão).
function RedirecionarInicio() {
  const usuario = obterSessao();
  return <Navigate to={usuario ? rotaInicial(usuario) : '/login'} replace />;
}

function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route element={<LayoutPrincipal />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/exercicios" element={<Exercicios />} />
          <Route path="/treinos" element={<Treinos />} />
          <Route path="/treinos/novo" element={<TreinoFormulario modo="criar" />} />
          <Route path="/treinos/:id/editar" element={<TreinoFormulario modo="editar" />} />
          <Route path="/treinos/:id" element={<TreinoFormulario modo="visualizar" />} />
          <Route path="/categorias" element={<Categorias />} />
          <Route path="/participantes" element={<Participantes />} />
        </Route>

        <Route path="/admin" element={<LayoutAdmin />}>
          <Route index element={<AdminInicio />} />
          <Route path="participantes" element={<GerenciarParticipantes />} />
          <Route path="participantes/novo" element={<CadastroParticipante />} />
          <Route path="participantes/:id/editar" element={<EditarParticipante />} />
          <Route path="pesquisadores" element={<GerenciarPesquisadores />} />
          <Route path="pesquisadores/novo" element={<CadastroPesquisador />} />
          <Route path="pesquisadores/:id/editar" element={<EditarPesquisador />} />
        </Route>

        <Route path="/login" element={<Login />} />
        <Route path="/esqueci-senha" element={<EsqueciSenha />} />
        <Route path="*" element={<RedirecionarInicio />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
