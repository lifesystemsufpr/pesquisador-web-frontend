import { TabelaRankingFase } from './TabelaRankingFase';
import { useRanking } from './useRanking';

/**
 * Seção "Ranking por fase" do Painel do Pesquisador: traz o mesmo componente de
 * ranking do app mobile (Top alunos por pontos/estrelas/medalhas/troféus) em 3
 * rankings distintos — um para cada fase do programa (Básico/Iniciante,
 * Intermediário e Avançado).
 */
export function RankingFases() {
  const { rankings, carregando, erro } = useRanking();

  return (
    <section className="painel-ranking" aria-labelledby="ranking-titulo">
      <h2 id="ranking-titulo" className="painel-ranking__titulo">
        Ranking por fase
      </h2>
      <p className="painel-ranking__subtitulo">Top alunos de cada fase, pela mesma pontuação exibida no aplicativo.</p>

      {erro && !rankings ? (
        <p className="pagina__erro" role="alert">
          {erro}
        </p>
      ) : null}

      {!rankings && carregando ? (
        <p className="painel__status" role="status">
          Carregando rankings…
        </p>
      ) : null}

      {rankings ? (
        <div className={`painel-ranking__grade${carregando ? ' painel__conteudo--atualizando' : ''}`} aria-busy={carregando}>
          {rankings.map((ranking) => (
            <TabelaRankingFase key={ranking.fase} ranking={ranking} />
          ))}
        </div>
      ) : null}
    </section>
  );
}
