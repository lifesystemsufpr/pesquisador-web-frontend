import React from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';

import { ApiError } from '../../api/client';
import { atualizarParticipante, listarParticipantes } from '../../api/participantes';
import { CampoSenha } from '../../componentes/CampoSenha';
import type { FaseCodigo, ParticipanteResumo, Sexo } from '../../types/api';
import { apenasDigitosCpf, cpfValido, formatarCpf } from '../../utils/cpf';
import { validarEmail } from '../../utils/email';
import { OPCOES_FASE, rotuloFase } from '../../utils/fase';
import { MENSAGEM_REGRA_SENHA, senhaAtendeRegra } from '../../utils/senha';

function hojeFormatado(): string {
  return new Date().toISOString().slice(0, 10);
}

type Formulario = {
  nome: string;
  cpf: string;
  email: string;
  senha: string;
  confirmacao: string;
  dataNascimento: string;
  sexo: Sexo | '';
  faseInicial: FaseCodigo;
};

function formularioDe(participante: ParticipanteResumo): Formulario {
  return {
    nome: participante.nome,
    cpf: formatarCpf(participante.cpf),
    email: participante.email,
    senha: '',
    confirmacao: '',
    dataNascimento: participante.dataNascimento ?? '',
    sexo: participante.sexo ?? '',
    faseInicial: participante.faseInicial ?? 'INICIANTE',
  };
}

export function EditarParticipante() {
  const { id } = useParams();
  const participanteId = Number(id);
  const location = useLocation();
  const navigate = useNavigate();
  const participanteInicial = (location.state as { participante?: ParticipanteResumo } | null)?.participante;

  const participanteDoState =
    participanteInicial && participanteInicial.participanteId === participanteId ? participanteInicial : null;

  const [formulario, setFormulario] = React.useState<Formulario | null>(
    participanteDoState ? formularioDe(participanteDoState) : null,
  );
  const [faseAtual, setFaseAtual] = React.useState<FaseCodigo | null>(participanteDoState?.faseAtual ?? null);
  const [carregando, setCarregando] = React.useState(!formulario);
  const [salvando, setSalvando] = React.useState(false);
  const [erro, setErro] = React.useState<string | null>(null);
  const [sucesso, setSucesso] = React.useState(false);

  React.useEffect(() => {
    if (formulario || !Number.isFinite(participanteId) || participanteId <= 0) {
      return;
    }

    let ativo = true;
    listarParticipantes()
      .then((lista) => {
        if (!ativo) return;
        const encontrado = lista.find((item) => item.participanteId === participanteId);
        if (!encontrado) {
          setErro('Participante não encontrado.');
          setCarregando(false);
          return;
        }
        setFormulario(formularioDe(encontrado));
        setFaseAtual(encontrado.faseAtual ?? null);
        setCarregando(false);
      })
      .catch((erroCapturado) => {
        if (!ativo) return;
        setErro(
          erroCapturado instanceof ApiError
            ? erroCapturado.message
            : 'Não foi possível carregar o participante.',
        );
        setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [formulario, participanteId]);

  if (!Number.isFinite(participanteId) || participanteId <= 0) {
    return <Navigate to="/admin/participantes" replace />;
  }

  const atualizar = (campo: keyof Formulario) => (valor: string) =>
    setFormulario((atual) => (atual ? { ...atual, [campo]: valor } : atual));

  const handleSubmit = async (evento: React.FormEvent) => {
    evento.preventDefault();
    if (!formulario) return;
    setErro(null);
    setSucesso(false);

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
      const atualizado = await atualizarParticipante(participanteId, {
        nome: formulario.nome.trim(),
        cpf: apenasDigitosCpf(formulario.cpf),
        email: emailValidado.email,
        dataNascimento: formulario.dataNascimento,
        sexo: formulario.sexo as Sexo,
        faseInicial: formulario.faseInicial,
        ...(formulario.senha ? { senha: formulario.senha } : {}),
      });
      setSucesso(true);
      if (atualizado.faseAtual) {
        setFaseAtual(atualizado.faseAtual);
      }
      setFormulario((atual) => (atual ? { ...atual, senha: '', confirmacao: '' } : atual));
    } catch (erroCapturado) {
      setErro(erroCapturado instanceof ApiError ? erroCapturado.message : 'Não foi possível salvar as alterações.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="admin-formulario">
      <Link to="/admin/participantes" className="admin__voltar">
        ← Voltar para participantes
      </Link>
      <h1 className="admin__titulo">Editar participante</h1>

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
                  setFormulario((atual) =>
                    atual ? { ...atual, sexo: evento.target.value as typeof atual.sexo } : atual,
                  )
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

          <label className="campo">
            Fase inicial
            <select
              value={formulario.faseInicial}
              onChange={(evento) =>
                setFormulario((atual) =>
                  atual ? { ...atual, faseInicial: evento.target.value as FaseCodigo } : atual,
                )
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
            {faseAtual ? `Fase atual no programa: ${rotuloFase(faseAtual)}. ` : ''}
            Alterar a fase inicial recalcula a fase atual a partir dela, considerando os treinos já concluídos.
          </p>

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
            <button type="button" className="botao botao--contorno" onClick={() => navigate('/admin/participantes')}>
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
