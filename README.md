# Meraki — área web

Área web do Meraki, plataforma de acompanhamento remoto de exercícios físicos para a terceira idade.

- **Pesquisador:** consulta indicadores, participantes e gerencia categorias, exercícios e protocolos de treino.
- **Administrador:** tem tudo isso e cadastra e mantém contas de participantes e pesquisadores.

**Acesso:** https://meraki.lifesystems.dev. A API atende no mesmo endereço, em `/api`.

**Stack:** React 19, TypeScript, Vite 8 e React Router 7.

Repositórios relacionados: [API](https://github.com/lifesystemsufpr/exercicios-app-backend) e [aplicativo do participante](https://github.com/lifesystemsufpr/exercicios-app-frontend).

## Como subir

| Cenário | Como |
| --- | --- |
| Site publicado | Abra https://meraki.lifesystems.dev. O deploy é uma imagem gerada pela infra: push em `develop` (dev) ou `main` (prod). Detalhes no [guia de implantação](https://github.com/lifesystemsufpr/lifesystems-infra/blob/main/docs/exercicios-pesquisador.md). |
| Interface local + API publicada | `.env` com `VITE_API_URL=https://meraki.lifesystems.dev/api`, depois `npm ci` e `npm run dev`. |
| Interface e API locais | Suba a [API](https://github.com/lifesystemsufpr/exercicios-app-backend), depois `cp .env.example .env`, `npm ci` e `npm run dev`. |

Requisitos para rodar localmente: Node.js 24 e npm. O Vite sobe em `http://localhost:5173`, origem já liberada no CORS da API.

| Variável | Função |
| --- | --- |
| `VITE_API_URL` | Base da API. Local: `http://localhost:3000`. Imagem publicada: `/api` |
| `VITE_BASE_PATH` | Base do Vite e do React Router (padrão `/`) |

| Script | Função |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Typecheck e build em `dist/` |
| `npm run lint` | Oxlint |
| `npm run preview` | Serve o `dist/` |

## Acesso

- Login: `POST /web/login`, com e-mail e senha. A sessão fica em `localStorage` (`usuarioLogado`).
- O administrador recebe um token, enviado em `Authorization: Bearer <token>`. O pesquisador entra sem token.
- Sem sessão, as páginas internas levam a `/login`. `/admin` aceita só administrador.
- Redefinir senha (`/esqueci-senha`): `PATCH /pesquisadores/senha`, com 8 ou mais caracteres, letra e número.
- Contas de demonstração, criadas pelo seed da API (que apaga o banco): `admin@ufpr.br` / `admin123` e `pesquisador@ufpr.br` / `pesquisa123`.

## Páginas

| Caminho | Página | Perfil |
| --- | --- | --- |
| `/dashboard` | Painel de indicadores (período, sexo, faixa etária) | Pesquisador e admin |
| `/categorias` | Categorias | Pesquisador e admin |
| `/exercicios` | Biblioteca, com vídeo e upload | Pesquisador e admin |
| `/treinos`, `/treinos/novo`, `/treinos/:id`, `/treinos/:id/editar` | Protocolos de treino | Pesquisador e admin |
| `/participantes` | Consulta de participantes | Pesquisador e admin |
| `/admin` | Atalhos administrativos | Admin |
| `/admin/participantes`, `/novo`, `/:id/editar` | Gestão de participantes | Admin |
| `/admin/pesquisadores`, `/novo`, `/:id/editar` | Gestão de pesquisadores | Admin |

## Cliente HTTP

`src/api/client.ts` prefixa `VITE_API_URL`, envia JSON (ou `FormData` no upload de vídeo), trata 204 sem corpo e converte `{ "error": "mensagem" }` em `ApiError` com o status HTTP. Vídeos: MP4, WebM ou MOV, até 50 MB.

## Estrutura

```text
src/
  api/          cliente HTTP e um módulo por recurso
  componentes/  campos, modal, paginação e logo
  layout/       layouts do pesquisador e do administrador
  paginas/      telas, formulário de treino e gráficos do painel
  types/        DTOs compartilhados
  utils/        validação de CPF, e-mail e senha
```

## Implantação

- A imagem compila com Node 24 e serve os arquivos no nginx, na porta 8080, sem privilégios de root. Rotas da SPA caem em `index.html` e `GET /healthz` responde ao healthcheck.
- Variante publicada: `domain`, com base `/` e API em `/api`.
- Pull requests rodam lint, typecheck e build. Pushes em `develop` e `main` publicam a imagem no GHCR e notificam `lifesystems-infra`, que cuida da VPS, dos healthchecks e do rollback.
- Configuração do repositório: segredos `LIFESYSTEMS_APP_ID` e `LIFESYSTEMS_APP_PRIVATE_KEY`, environments `dev` e `prod`, check `quality` obrigatório em PRs para `main`, force-push bloqueado e aprovação no environment `prod`.
