import React from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';

import { ApiError } from '../../api/client';
import { atualizarPesquisador, listarPesquisadores } from '../../api/pesquisadores';
import { CampoSenha } from '../../componentes/CampoSenha';
import type { PesquisadorResumo } from '../../types/api';
import { validarEmail } from '../../utils/email';
import { MENSAGEM_REGRA_SENHA, senhaAtendeRegra } from '../../utils/senha';

type Formulario = {
  nome: string;
  email: string;
  senha: string;
  confirmacao: string;
};

function formularioDe(pesquisador: PesquisadorResumo): Formulario {
  return {
    nome: pesquisador.nome,
    email: pesquisador.email,
    senha: '',
    confirmacao: '',
  };
}

export function EditarPesquisador() {
  const { id } = useParams();
  const pesquisadorId = Number(id);
  const location = useLocation();
  const navigate = useNavigate();
  const pesquisadorInicial = (location.state as { pesquisador?: PesquisadorResumo } | null)?.pesquisador;

  const [formulario, setFormulario] = React.useState<Formulario | null>(
    pesquisadorInicial && pesquisadorInicial.pesquisadorId === pesquisadorId
      ? formularioDe(pesquisadorInicial)
      : null,
  );
  const [carregando, setCarregando] = React.useState(!formulario);
  const [salvando, setSalvando] = React.useState(false);
  const [erro, setErro] = React.useState<string | null>(null);
  const [sucesso, setSucesso] = React.useState(false);

  React.useEffect(() => {
    if (formulario || !Number.isFinite(pesquisadorId) || pesquisadorId <= 0) {
      return;
    }

    let ativo = true;
    listarPesquisadores()
      .then((lista) => {
        if (!ativo) return;
        const encontrado = lista.find((item) => item.pesquisadorId === pesquisadorId);
        if (!encontrado) {
          setErro('Pesquisador não encontrado.');
          setCarregando(false);
          return;
        }
        setFormulario(formularioDe(encontrado));
        setCarregando(false);
      })
      .catch((erroCapturado) => {
        if (!ativo) return;
        setErro(
          erroCapturado instanceof ApiError
            ? erroCapturado.message
            : 'Não foi possível carregar o pesquisador.',
        );
        setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [formulario, pesquisadorId]);

  if (!Number.isFinite(pesquisadorId) || pesquisadorId <= 0) {
    return <Navigate to="/admin/pesquisadores" replace />;
  }

  const atualizar = (campo: keyof Formulario) => (valor: string) =>
    setFormulario((atual) => (atual ? { ...atual, [campo]: valor } : atual));

  const handleSubmit = async (evento: React.FormEvent) => {
    evento.preventDefault();
    if (!formulario) return;
    setErro(null);
    setSucesso(false);

    if (formulario.nome.includes('@')) {
      setErro('No campo Nome completo, informe o nome do pesquisador, não o email.');
      return;
    }
    const emailValidado = validarEmail(formulario.email);
    if (!emailValidado.ok) {
      setErro(emailValidado.erro);
      return;
    }
    if (formulario.senha || formulario.confirmacao) {
      if (!senhaAtendeRegra(formulario.senha)) {
        setErro(MENSAGEM_REGRA_SENHA);
        return;
      }
      if (formulario.senha !== formulario.confirmacao) {
        setErro('As senhas não coincidem.');
        return;
      }
    }

    setSalvando(true);
    try {
      await atualizarPesquisador(pesquisadorId, {
        nome: formulario.nome.trim(),
        email: emailValidado.email,
        ...(formulario.senha ? { senha: formulario.senha } : {}),
      });
      setSucesso(true);
      setFormulario((atual) => (atual ? { ...atual, senha: '', confirmacao: '' } : atual));
    } catch (erroCapturado) {
      setErro(erroCapturado instanceof ApiError ? erroCapturado.message : 'Não foi possível salvar as alterações.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="admin-formulario">
      <Link to="/admin/pesquisadores" className="admin__voltar">
        ← Voltar para pesquisadores
      </Link>
      <h1 className="admin__titulo">Editar pesquisador</h1>

      {carregando ? <p>Carregando...</p> : null}
      {erro && !formulario ? <p className="pagina__erro">{erro}</p> : null}

      {formulario ? (
        <form className="cartao admin-formulario__cartao" onSubmit={handleSubmit}>
          <label className="campo">
            Nome completo
            <input
              type="text"
              value={formulario.nome}
              onChange={(evento) => atualizar('nome')(evento.target.value)}
              autoComplete="off"
              autoFocus
              required
            />
          </label>

          <label className="campo">
            Email
            <input
              type="email"
              value={formulario.email}
              onChange={(evento) => atualizar('email')(evento.target.value)}
              autoComplete="off"
              required
            />
          </label>

          <div className="admin-formulario__grade">
            <CampoSenha
              rotulo="Nova senha (opcional)"
              valor={formulario.senha}
              onChange={atualizar('senha')}
              autoComplete="new-password"
              obrigatorio={false}
            />
            <CampoSenha
              rotulo="Confirmar nova senha"
              valor={formulario.confirmacao}
              onChange={atualizar('confirmacao')}
              autoComplete="new-password"
              obrigatorio={false}
            />
          </div>
          <p className="admin-formulario__dica">
            Deixe em branco para manter a senha atual. Se alterar, use pelo menos 8 caracteres, com letras e números.
          </p>

          {erro ? <p className="pagina__erro login__erro">{erro}</p> : null}
          {sucesso ? <p className="login__sucesso">Dados atualizados com sucesso.</p> : null}

          <div className="admin-formulario__acoes">
            <button type="button" className="botao botao--contorno" onClick={() => navigate('/admin/pesquisadores')}>
              Voltar
            </button>
            <button type="submit" className="botao botao--primario" disabled={salvando}>
              {salvando ? 'Salvando...' : 'Salvar alterações'}
            </button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
