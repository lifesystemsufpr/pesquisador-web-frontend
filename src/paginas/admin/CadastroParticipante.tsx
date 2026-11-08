import { Link } from 'react-router-dom';

// Espaço reservado: o cadastro de participante é desenvolvido em outra frente.
export function CadastroParticipante() {
  return (
    <div className="admin-formulario">
      <Link to="/admin" className="admin__voltar">
        ← Voltar ao início
      </Link>
      <h1 className="admin__titulo">Cadastrar participante</h1>

      <div className="cartao admin-formulario__cartao">
        <p className="admin__subtitulo">O cadastro de participantes ainda está em desenvolvimento.</p>
      </div>
    </div>
  );
}
