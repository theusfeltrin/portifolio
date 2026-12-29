# Portfólio — Matheus T. Feltrin

Portfólio pessoal de Full-Stack Developer, com um **playground interativo** da
Transactions API (REST com API key, idempotência, paginação e rate limit).

🔗 **Online:** https://matheus-feltrin-portifolio.vercel.app/

## Stack

React 19 · TypeScript · Vite · Tailwind CSS 4 · i18next (PT/EN)

## Rodando localmente

```bash
npm install
cp .env.example .env.local   # opcional, veja abaixo
npm run dev
```

| Script            | O que faz                         |
| ----------------- | --------------------------------- |
| `npm run dev`     | servidor de desenvolvimento       |
| `npm run build`   | checagem de tipos + build         |
| `npm run lint`    | ESLint                            |
| `npm run preview` | serve o build de produção         |
| `npm test`        | testes unitários (Vitest)         |
| `npm run test:e2e`| smoke test no navegador (Playwright; na 1ª vez rode `npx playwright install chromium`) |

O GitHub Actions (`.github/workflows/ci.yml`) roda lint, build e os dois testes em cada PR e push na `main`.

## Variáveis de ambiente

| Variável                | Obrigatória | Descrição |
| ----------------------- | ----------- | --------- |
| `VITE_API_BASE_URL`     | não | URL da Transactions API (ex.: `https://api.exemplo.com/api/v1`). **Vazia = modo demo.** |
| `VITE_API_KEY`          | com a API | Mesma `API_KEY` do backend. Vai para o bundle, não é secreta. |
| `VITE_CONTACT_ENDPOINT` | não | Endpoint JSON do formulário (Formspree, FormSubmit…). Vazio = abre o app de e-mail do visitante. |

## Playground: modo demo × API real

O client HTTP (`src/api/transactions-client.ts`) é o mesmo nos dois modos. Sem
`VITE_API_BASE_URL`, ele usa `src/api/mock-transactions.ts`, uma implementação em
memória com a mesma assinatura do `fetch` que segue o contrato do backend:
validação na mesma ordem (`x-api-key` → `x-user-id` → rate limit → idempotência →
corpo), `Idempotency-Key` com replay e `422` em reuso, isolamento por `x-user-id`
e paginação. A interface mostra um aviso de "modo demo" enquanto a API não estiver publicada.

Para ligar a API real, defina `VITE_API_BASE_URL` e `VITE_API_KEY` nas Environment
Variables da Vercel e faça um novo deploy.

## Estrutura

```
src/
  api/          clients HTTP (transações, contato) e mock da API
  components/   seções da página e o playground
  config/       dados de perfil (e-mail, redes)
  data/         projetos exibidos
  i18n/         traduções PT/EN
  theme/        paleta (tema inspirado no VS Code)
```
