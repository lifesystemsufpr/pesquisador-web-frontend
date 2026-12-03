import { obterTokenSessao } from './sessao';
import type { ErroApi } from '../types/api';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export class ApiError extends Error {
  status: number;

  constructor(erro: ErroApi, status: number) {
    super(erro.error);
    this.status = status;
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
}

// Comunicação stateless: cada chamada é independente, sem sessão mantida no
// servidor entre requisições.
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const isFormData = options.body instanceof FormData;
  const token = obterTokenSessao();

  const headers: Record<string, string> = {};
  // FormData define seu próprio Content-Type (multipart, com boundary) — não sobrescrever.
  if (!isFormData) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_URL}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: isFormData ? (options.body as FormData) : options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    // As rotas de categorias respondem { codigo, mensagem }; as demais, { error }.
    const erro: ErroApi = payload?.error
      ? payload
      : typeof payload?.mensagem === 'string'
        ? { error: payload.mensagem }
        : { error: `Erro ${response.status}` };
    throw new ApiError(erro, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}
