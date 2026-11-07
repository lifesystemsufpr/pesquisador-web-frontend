import React from 'react';
import { Link } from 'react-router-dom';

import { ApiError } from '../../api/client';
import { cadastrarPesquisador } from '../../api/pesquisadores';
import { CampoSenha } from '../../componentes/CampoSenha';
import type { PesquisadorCadastrado } from '../../types/api';
import { MENSAGEM_REGRA_SENHA, senhaAtendeRegra } from '../../utils/senha';

const FORMULARIO_VAZIO = { nome: '', email: '', universidade: '', senha: '', confirmacao: '' };

export function CadastroPesquisador() {
  const [formulario, setFormulario] = React.useState(FORMULARIO_VAZIO);
  const [salvando, setSalvando] = React.useState(false);
  const [erro, setErro] = React.useState<string | null>(null);
  const [cadastrado, setCadastrado] = React.useState<PesquisadorCadastrado | null>(null);

  const atualizar = (campo: keyof typeof FORMULARIO_VAZIO) => (valor: string) =>
    setFormulario((atual) => ({ ...atual, [campo]: valor }));

  const handleSubmit = async (evento: React.FormEvent) => {
    evento.preventDefault();
    setErro(null);

    if (!senhaAtendeRegra(formulario.senha)) {
      setErro(MENSAGEM_REGRA_SENHA);
      return;
    }
    if (formulario.senha !== formulario.confirmacao) {
      setErro('As senhas não coincidem.');
      return;
    }

    setSalvando(true);
    try {
      const pesquisador = await cadastrarPesquisador({
        nome: formulario.nome.trim(),
        email: formulario.email.trim(),
        universidade: formulario.universidade.trim(),
        senha: formulario.senha,
      });
      setCadastrado(pesquisador);
    } catch (erroCapturado) {
      setErro(erroCapturado instanceof ApiError ? erroCapturado.message : 'Não foi possível cadastrar o pesquisador.');
    } finally {
      setSalvando(false);
    }
  };

  const cadastrarOutro = () => {
    setFormulario(FORMULARIO_VAZIO);
    setCadastrado(null);
  };

  return (
    <div className="admin-formulario">
      <Link to="/admin" className="admin__voltar">
        ← Voltar ao início
      </Link>
      <h1 className="admin__titulo">Cadastrar pesquisador</h1>

      {cadastrado ? (
        <div className="cartao admin-formulario__cartao">
          <p className="login__sucesso">
            <strong>{cadastrado.nome}</strong> foi cadastrado(a) com sucesso. O acesso à área web é feito com o email{' '}
            <strong>{cadastrado.email}</strong> e a senha definida aqui.
          </p>
          <div className="admin-formulario__acoes">
            <Link to="/admin" className="botao botao--contorno">
              Voltar ao início
            </Link>
            <button type="button" className="botao botao--primario" onClick={cadastrarOutro}>
              Cadastrar outro pesquisador
            </button>
          </div>
        </div>
      ) : (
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
              placeholder="nome@universidade.br"
              autoComplete="off"
              required
            />
          </label>

          <label className="campo">
            Universidade
            <input
              type="text"
              value={formulario.universidade}
              onChange={(evento) => atualizar('universidade')(evento.target.value)}
              placeholder="Ex.: UFPR"
              required
            />
          </label>

          <div className="admin-formulario__grade">
            <CampoSenha
              rotulo="Senha"
              valor={formulario.senha}
              onChange={atualizar('senha')}
              autoComplete="new-password"
            />
            <CampoSenha
              rotulo="Confirmar senha"
              valor={formulario.confirmacao}
              onChange={atualizar('confirmacao')}
              autoComplete="new-password"
            />
          </div>
          <p className="admin-formulario__dica">Pelo menos 8 caracteres, com letras e números.</p>

          {erro ? <p className="pagina__erro login__erro">{erro}</p> : null}

          <div className="admin-formulario__acoes">
            <Link to="/admin" className="botao botao--contorno">
              Cancelar
            </Link>
            <button type="submit" className="botao botao--primario" disabled={salvando}>
              {salvando ? 'Cadastrando...' : 'Cadastrar pesquisador'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
