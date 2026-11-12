import { apiRequest } from './client';
import type { DashboardDados, FiltrosDashboard } from '../paginas/dashboard/dashboard.types';

/**
 * Ponto único de acesso aos dados do Painel de indicadores (`GET /dashboard` no backend).
 */
export function buscarDashboard(filtros: FiltrosDashboard): Promise<DashboardDados> {
  const parametros = new URLSearchParams({
    periodoDias: String(filtros.periodoDias),
    sexo: filtros.sexo,
    faixaEtaria: filtros.faixaEtaria,
  });
  return apiRequest<DashboardDados>(`/dashboard?${parametros}`);
}
