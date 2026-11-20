import React from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';

import { ApiError } from '../api/client';
import { login, obterSessao, rotaInicial, salvarSessao } from '../api/autenticacao';
import { CampoSenha } from '../componentes/CampoSenha';
import { LayoutAutenticacao } from '../layout/LayoutAutenticacao';

export function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  // Página que o usuário tentou abrir antes de ser mandado para o login.
  const origem = (location.state as { origem?: string } | null)?.origem;
  const [email, setEmail] = React.useState('');
  const [senha, setSenha] = React.useState('');
  const [entrando, setEntrando] = React.useState(false);
  const [erro, setErro] = React.useState<string | null>(null);

  const handleSubmit = async (evento: React.FormEvent) => {
    evento.preventDefault();
    setErro(null);
    setEntrando(true);
    try {
      const usuario = await login({ email: email.trim(), senha });
      salvarSessao(usuario);
      // Só volta para a página de origem se ela pertencer ao perfil que entrou.
      const origemDoPerfil = origem && origem.startsWith('/admin') === (usuario.tipo === 'ADMIN');
      navigate(origemDoPerfil ? origem : rotaInicial(usuario), { replace: true });
    } catch (erroCapturado) {
      setErro(erroCapturado instanceof ApiError ? erroCapturado.message : 'Não foi possível entrar. Tente novamente.');
    } finally {
      setEntrando(false);
    }
  };

  const sessao = obterSessao();
  if (sessao) {
    return <Navigate to={rotaInicial(sessao)} replace />;
  }

  return (
    <LayoutAutenticacao>
      <form className="login__cartao" onSubmit={handleSubmit}>
        <div className="login__marca" aria-label="Meraki">
          Meraki
        </div>
        <h2 className="login__titulo">Entrar</h2>
        <p className="login__subtitulo">Informe seu email e senha para acessar o sistema.</p>

        <label className="campo">
          Email
          <input
            type="email"
            value={email}
            onChange={(evento) => setEmail(evento.target.value)}
            placeholder="seu@email.com"
            autoComplete="email"
            autoFocus
            required
          />
        </label>

        <CampoSenha
          rotulo="Senha"
          valor={senha}
          onChange={setSenha}
          placeholder="Digite sua senha"
          autoComplete="current-password"
        />

        <Link to="/esqueci-senha" className="login__link login__link--direita">
          Esqueci minha senha
        </Link>

        {erro ? <p className="pagina__erro login__erro">{erro}</p> : null}

        <button type="submit" className="botao botao--primario login__botao" disabled={entrando}>
          {entrando ? 'Entrando...' : 'Entrar'}
        </button>
      </form>
    </LayoutAutenticacao>
  );
}
