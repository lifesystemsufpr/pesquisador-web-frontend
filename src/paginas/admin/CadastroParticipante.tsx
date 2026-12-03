import React from 'react';
import { Link } from 'react-router-dom';

import { ApiError } from '../../api/client';
import { cadastrarParticipante } from '../../api/participantes';
import { CampoSenha } from '../../componentes/CampoSenha';
import type { FaseCodigo, ParticipanteCadastrado, Sexo } from '../../types/api';
import { apenasDigitosCpf, cpfValido, formatarCpf } from '../../utils/cpf';
import { validarEmail } from '../../utils/email';
import { OPCOES_FASE } from '../../utils/fase';
import { MENSAGEM_REGRA_SENHA, senhaAtendeRegra } from '../../utils/senha';

const FORMULARIO_VAZIO = {
  nome: '',
  cpf: '',
  email: '',
  senha: '',
  confirmacao: '',
  dataNascimento: '',
  sexo: '' as Sexo | '',
  faseInicial: 'INICIANTE' as FaseCodigo,
};

/** Data de hoje em "YYYY-MM-DD", usada como limite máximo do campo de data de nascimento. */
function hojeFormatado(): string {
  return new Date().toISOString().slice(0, 10);
}

export function CadastroParticipante() {
  const [formulario, setFormulario] = React.useState(FORMULARIO_VAZIO);
  const [salvando, setSalvando] = React.useState(false);
  const [erro, setErro] = React.useState<string | null>(null);
  const [cadastrado, setCadastrado] = React.useState<ParticipanteCadastrado | null>(null);

  const atualizar = (campo: keyof typeof FORMULARIO_VAZIO) => (valor: string) =>
    setFormulario((atual) => ({ ...atual, [campo]: valor }));

  const handleSubmit = async (evento: React.FormEvent) => {
    evento.preventDefault();
    setErro(null);

    if (formulario.nome.includes('@')) {
      setErro('No campo Nome completo, informe o nome do participante, não o email.');
      return;
    }
    const emailValidado = validarEmail(formulario.email);
    if (!emailValidado.ok) {
      setErro(emailValidado.erro);
      return;
    }
    if (!cpfValido(formulario.cpf)) {
      setErro('Informe um CPF válido.');
      return;
    }
    if (!formulario.dataNascimento) {
      setErro('Informe a data de nascimento do participante.');
      return;
    }
    if (formulario.dataNascimento > hojeFormatado()) {
      setErro('A data de nascimento não pode ser no futuro.');
      return;
    }
    if (formulario.sexo !== 'FEMININO' && formulario.sexo !== 'MASCULINO') {
      setErro('Selecione o sexo do participante.');
      return;
    }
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
      const participante = await cadastrarParticipante({
        nome: formulario.nome.trim(),
        cpf: apenasDigitosCpf(formulario.cpf),
        email: emailValidado.email,
        senha: formulario.senha,
        dataNascimento: formulario.dataNascimento,
        sexo: formulario.sexo as Sexo,
        faseInicial: formulario.faseInicial,
      });
      setCadastrado(participante);
    } catch (erroCapturado) {
      setErro(erroCapturado instanceof ApiError ? erroCapturado.message : 'Não foi possível cadastrar o participante.');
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
      <Link to="/admin/participantes" className="admin__voltar">
        ← Voltar para participantes
      </Link>
      <h1 className="admin__titulo">Cadastrar participante</h1>

      {cadastrado ? (
        <div className="cartao admin-formulario__cartao">
          <p className="login__sucesso">
            <strong>{cadastrado.nome}</strong> foi cadastrado(a) com sucesso. O acesso ao aplicativo é feito com o CPF{' '}
            <strong>{formatarCpf(cadastrado.cpf)}</strong> e a senha definida aqui.
          </p>
          <div className="admin-formulario__acoes">
            <Link to="/admin/participantes" className="botao botao--contorno">
              Voltar para participantes
            </Link>
            <button type="button" className="botao botao--primario" onClick={cadastrarOutro}>
              Cadastrar outro participante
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
            CPF
            <input
              type="text"
              inputMode="numeric"
              value={formulario.cpf}
              onChange={(evento) => atualizar('cpf')(formatarCpf(evento.target.value))}
              placeholder="000.000.000-00"
              autoComplete="off"
              required
            />
          </label>

          <label className="campo">
            Email
            <input
              type="email"
              value={formulario.email}
              onChange={(evento) => atualizar('email')(evento.target.value)}
              placeholder="nome@email.com"
              autoComplete="off"
              required
            />
          </label>

          <div className="admin-formulario__grade">
            <label className="campo">
              Data de nascimento
              <input
                type="date"
                value={formulario.dataNascimento}
                onChange={(evento) => atualizar('dataNascimento')(evento.target.value)}
                max={hojeFormatado()}
                required
              />
            </label>

            <label className="campo">
              Sexo
              <select
                value={formulario.sexo}
                onChange={(evento) =>
                  setFormulario((atual) => ({ ...atual, sexo: evento.target.value as typeof atual.sexo }))
                }
                required
              >
                <option value="" disabled>
                  Selecione
                </option>
                <option value="FEMININO">Feminino</option>
                <option value="MASCULINO">Masculino</option>
              </select>
            </label>
          </div>
          <p className="admin-formulario__dica">
            Esses dados são usados apenas nas análises agregadas do Painel do Pesquisador (idade e sexo).
          </p>

          <label className="campo">
            Fase inicial
            <select
              value={formulario.faseInicial}
              onChange={(evento) =>
                setFormulario((atual) => ({ ...atual, faseInicial: evento.target.value as FaseCodigo }))
              }
              required
            >
              {OPCOES_FASE.map((opcao) => (
                <option key={opcao.valor} value={opcao.valor}>
                  {opcao.rotulo}
                </option>
              ))}
            </select>
          </label>
          <p className="admin-formulario__dica">
            Fase em que o participante começa o programa. Depois, ele avança automaticamente ao concluir os níveis.
          </p>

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
          <p className="admin-formulario__dica">
            O participante entra no aplicativo com o CPF e esta senha. Pelo menos 8 caracteres, com letras e números.
          </p>

          {erro ? <p className="pagina__erro login__erro">{erro}</p> : null}

          <div className="admin-formulario__acoes">
            <Link to="/admin/participantes" className="botao botao--contorno">
              Cancelar
            </Link>
            <button type="submit" className="botao botao--primario" disabled={salvando}>
              {salvando ? 'Cadastrando...' : 'Cadastrar participante'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
