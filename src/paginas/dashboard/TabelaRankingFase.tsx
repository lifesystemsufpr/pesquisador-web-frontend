import { IconeEstrela, IconeMedalha, IconePontos, IconeTrofeu } from '../../componentes/icones';
import { CartaoPainel } from './CartaoPainel';
import { formatarInteiro } from './formatadores';
import type { FaseTreino, RankingFaseDTO, RankingItemDTO } from '../../types/engajamento';

/**
 * Ranking de uma fase (Top alunos) para o Painel do Pesquisador — mesmo conteúdo e
 * critério de ordenação do componente `TabelaRanking` do app mobile (pontos →
 * estrelas → medalhas → troféus), em uma versão web (tabela HTML em vez de
 * View/Text do React Native).
 */

const CLASSE_POR_FASE: Record<FaseTreino, string> = {
  INICIANTE: 'painel-nivel--iniciante',
  INTERMEDIARIO: 'painel-nivel--intermediario',
  AVANCADO: 'painel-nivel--avancado',
};

const colunas = [
  { chave: 'pontos' as const, Icone: IconePontos, rotulo: 'Pontos' },
  { chave: 'estrelas' as const, Icone: IconeEstrela, rotulo: 'Estrelas' },
  { chave: 'medalhas' as const, Icone: IconeMedalha, rotulo: 'Medalhas' },
  { chave: 'trofeus' as const, Icone: IconeTrofeu, rotulo: 'Troféus' },
];

function LinhaRanking({ linha }: { linha: RankingItemDTO }) {
  return (
    <tr>
      <td className="tabela-ranking__posicao">{linha.posicao}º</td>
      <td className="tabela-ranking__nome">{linha.nome}</td>
      {colunas.map((coluna) => (
        <td key={coluna.chave} className="tabela-ranking__valor">
          {formatarInteiro(linha[coluna.chave])}
        </td>
      ))}
    </tr>
  );
}

export function TabelaRankingFase({ ranking }: { ranking: RankingFaseDTO }) {
  return (
    <CartaoPainel
      titulo={`Ranking ${ranking.faseLabel} — Top alunos`}
      className={`tabela-ranking ${CLASSE_POR_FASE[ranking.fase]}`}
    >
      {ranking.itens.length === 0 ? (
        <p className="painel-vazio">Nenhum aluno nesta fase ainda.</p>
      ) : (
        <table className="tabela-ranking__tabela">
          <thead>
            <tr>
              <th className="tabela-ranking__posicao">#</th>
              <th className="tabela-ranking__nome">Aluno</th>
              {colunas.map((coluna) => (
                <th key={coluna.chave} className="tabela-ranking__valor" title={coluna.rotulo}>
                  <coluna.Icone className="tabela-ranking__icone" aria-hidden="true" />
                  <span className="tabela-ranking__rotulo-coluna">{coluna.rotulo}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ranking.itens.map((linha) => (
              <LinhaRanking key={linha.participanteId} linha={linha} />
            ))}
          </tbody>
        </table>
      )}

      <p className="tabela-ranking__rodape">{formatarInteiro(ranking.totalParticipantes)} participantes nesta fase</p>
    </CartaoPainel>
  );
}
