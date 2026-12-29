# Contexto do projeto — Portfólio Matheus T. Feltrin

> Leia este arquivo antes de mexer no projeto. Ele diz **para que o site existe**, **como o código
> está organizado** e **o que ainda falta melhorar**, em ordem de impacto.
> Contrato da Transactions API: `claude/intregration.md`.
> Última atualização: 2026-12-19.

---

## 1. Propósito

Site pessoal de **Matheus T. Feltrin, Full-Stack Developer (+7 anos)**.

**Objetivo de negócio:** fazer com que um recrutador ou um cliente, em **~30 segundos**,
entenda quem ele é, confie no trabalho e **entre em contato**. Toda mudança deve ser julgada
por isto: _aumenta a chance de contato?_

| Público            | O que procura                                     | O que o site precisa entregar                                      |
| ------------------ | ------------------------------------------------- | ------------------------------------------------------------------ |
| Recrutador técnico | Prova de senioridade, stack, histórico, currículo | Projetos funcionando, código no GitHub, experiência, CV em PDF     |
| Cliente (freela)   | Confiança e um jeito fácil de falar com ele       | Proposta de valor clara, cases com resultado, contato que funciona |

**Diferencial:** o **playground da Transactions API**, onde o visitante faz requisições de
verdade (ou simuladas, no modo demo) a uma API que o Matheus construiu.

- Produção: https://matheus-feltrin-portifolio.vercel.app/ (deploy automático na Vercel a partir da `main`)
- Repositório: https://github.com/theusfeltrin/portifolio
- Contato público: mat.feltrin@gmail.com · GitHub `@theusfeltrin` · LinkedIn `/in/matheus-trindade-feltrin`

---

## 2. Stack

| Camada     | Tecnologia                                                                          |
| ---------- | ----------------------------------------------------------------------------------- |
| UI         | React 19 + TypeScript 5.9 (strict)                                                  |
| Build      | Vite 7 (`npm run build` = `tsc -b && vite build`)                                   |
| Estilo     | Tailwind CSS 4 (`@tailwindcss/vite`) + variáveis CSS de tema (`App.css`), lidas via `src/theme/colors.ts` |
| i18n       | i18next + react-i18next, idiomas `pt-BR` (padrão) e `en`                            |
| Ícones     | react-icons (`fa6`, `bi`, `ri`, `si`)                                               |
| Qualidade  | ESLint 9 (flat config) + Prettier 3                                                 |
| Hospedagem | Vercel (SPA estática, sem backend próprio)                                          |

Não há roteador, gerenciador de estado nem biblioteca de requisições: é uma página única com
âncoras (`#about`, `#portfolio`, `#contact`) e `fetch` puro.

---

## 3. Estrutura

```
index.html            meta tags, Open Graph, favicon (lang padrão pt-BR)
public/               favicon.png, apple-touch-icon.png, profile.jpg, robots.txt, sitemap.xml
src/
  App.tsx             monta as seções na ordem: Navigation, Hero, About, Portfolio, Contact, Footer
  api/
    transactions-client.ts  client da Transactions API (x-api-key, x-user-id, idempotência, retry)
    mock-transactions.ts    API simulada com a assinatura do fetch (modo demo)
    contact-client.ts       envio do formulário (endpoint JSON ou mailto)
  components/
    hero-section.tsx, about-section.tsx, portifolio-section.tsx,
    contact-section.tsx, navigation.tsx, footer.tsx
    api-playground/   lista de endpoints, painel de request (com cURL), painel de response
  config/profile.ts   nome, e-mail, foto, GitHub, LinkedIn: ÚNICA fonte desses dados
  data/projects.ts    projetos exibidos (a descrição fica no i18n: portfolio.projects.<id>)
  i18n/               index.ts (detecção e persistência do idioma), pt-BR.json, en.json
  theme/colors.ts     cores como `var(--c-*)` + `tint()` (color-mix)
  theme/theme.ts      tema claro/escuro: detecção, persistência, `theme-color`
  types/transactions.ts  tipos do contrato da API
  utils/rich-text.tsx  <accent>/<keyword>/<number> dentro das traduções viram spans coloridos
claude/               contexto para agentes (este arquivo + contrato da API)
```

---

## 4. Como funciona

### Playground: modo demo × API real

- `IS_DEMO_API = !VITE_API_BASE_URL`. Sem a variável, o client usa `mockFetch` no lugar do `fetch`;
  **o resto do código é idêntico** nos dois modos.
- O mock segue o contrato de `claude/intregration.md`: ordem de validação
  (401 → 400 `INVALID_USER_ID` → 429 → idempotência → corpo), replay da `Idempotency-Key`, `422` quando a chave é
  reutilizada com outro corpo, isolamento por `x-user-id`, paginação (máx. 100) e rate limit de 60/min.
  O estado fica no `sessionStorage` (`mock-transactions-api`).
- No modo demo a interface mostra um selo "modo demo" e o texto explica que as respostas são simuladas.
  **Nunca** dizer que as requisições são reais quando `IS_DEMO_API` for verdadeiro.
- **Para ligar a API real:** definir `VITE_API_BASE_URL` e `VITE_API_KEY` nas Environment Variables
  da Vercel e fazer um novo deploy. Nenhuma mudança de código.

### Formulário de contato

- Com `VITE_CONTACT_ENDPOINT` (Formspree, FormSubmit…): POST JSON com timeout de 15 s.
- Sem ele: abre o app de e-mail do visitante com assunto e corpo prontos (`mailto`).
- Tem validação, estados (enviando, enviado, abriu o e-mail, erro com link direto), `aria-live` e um campo invisível anti-bot.

### i18n

- Todo texto visível vem de `pt-BR.json` / `en.json`. **As duas chaves precisam existir nos dois arquivos.**
- Idioma inicial: `localStorage.lang` → idioma do navegador → `pt-BR`. `setLanguage()` salva a escolha.
- A troca de idioma atualiza `<html lang>`, `document.title` e a meta description.
- Dados que não são texto (links, tags, stack) **não** ficam no i18n. Antes, o `en.json` tinha projetos
  falsos do template justamente por isso.

### Variáveis de ambiente (`.env.example`)

| Variável                | Sem valor                                                          |
| ----------------------- | ------------------------------------------------------------------ |
| `VITE_API_BASE_URL`     | playground em modo demo                                            |
| `VITE_API_KEY`          | `demo-key` no modo demo (a chave vai para o bundle, não é secreta) |
| `VITE_CONTACT_ENDPOINT` | formulário abre o `mailto`                                         |

---

## 5. Convenções

- **Prettier:** aspas simples, ponto e vírgula, `trailingComma: all`, 80 colunas, 2 espaços, LF.
- **Arquivos** em kebab-case, componentes nomeados (`export function X`), reexportados em `index.ts`.
- **Cores:** sempre de `colors` (`src/theme`), que apontam para variáveis CSS; nunca hex + alfa (use `tint()`).
  Em classes Tailwind use `[var(--c-accent)]`, nunca o hex. Valores dos dois temas ficam só no `App.css`.
- **Temas:** escuro (padrão) e claro. Ordem: escolha salva (`localStorage.theme`) → `prefers-color-scheme`. Um script
  no `index.html` aplica antes da primeira pintura. Blocos com classe `.terminal` (hero e playground) ficam escuros nos dois.
- **Identidade visual:** referência de API com detalhes de editor. IBM Plex Sans (texto e títulos) + IBM Plex Mono
  (código e rótulos). Títulos em texto normal, rótulo de código pequeno acima.
- **Animações:** entrada do hero (`.rise` com `--d`), digitação no terminal, revelação ao rolar (`data-reveal`),
  barra de progresso (scroll-driven), troca de tema em círculo (View Transitions). Tudo desliga com `prefers-reduced-motion`.
- **Acessibilidade:** existe um único `<h1>` (o nome, no hero). O terminal animado é `aria-hidden` com resumo em `sr-only`.
  Botões de ícone precisam de `aria-label`, e links externos usam `target="_blank" rel="noopener noreferrer"`.
- **Comentários** em português, explicando o porquê e não o quê.
- Antes de entregar: `npm run build` e `npm run lint` sem erros.

### Regras para agentes

- **Não inventar** experiência, empresas, números, depoimentos ou projetos. O que depende do Matheus está marcado
  como **[INSUMO]** na seção 7.
- Não fazer commit, push nem deploy sem pedido explícito.
- Não expor `x-user-id` nem a API key em logs ou na interface (o `JsonView` oculta `user_id`).
- Mudanças no client da API precisam continuar valendo para o mock e para a API real.

---

## 6. Estado atual (2026-12-19)

Correções feitas após uma auditoria do site (nota inicial **4/10**). **Ainda não foram commitadas.**

- [x] Formulário enviava só um `console.log` → agora envia (endpoint ou `mailto`), com validação e estados
- [x] E-mail falso `matheus@email.com` trocado pelo real; LinkedIn exibia o caminho errado
- [x] Playground chamava `undefined/transactions` (404) → modo demo com mock fiel ao contrato
- [x] Erro sem corpo JSON aparecia como `INTERNAL_SERVER_ERROR` → mapeado pelo status
- [x] "Sessão ativa" aparecia mesmo com a requisição falhando
- [x] No celular a página passava da largura da tela (452px em 375px) e escondia o menu
- [x] O `en.json` exibia projetos falsos do template → projetos movidos para `src/data/projects.ts`
- [x] Link "Código" vazio → aponta para `theusfeltrin/think_in_software`; botões somem quando não há link
- [x] SEO: título, `lang`, `h1`, meta description, Open Graph, favicon próprio
- [x] Idioma salvo entre visitas e detectado pelo navegador
- [x] Tags da stack neutras, parágrafo do hero em fonte sem serifa, foto sem corte
- [x] README do template trocado por um README do projeto

### Rodada 2 (2026-12-21, commitada no PR #1)

- [x] P2.10 títulos de seção legíveis (`SectionHeader`: rótulo de código pequeno + `h2` em texto normal; chaves `sections.*`)
- [x] P2.12 item ativo no menu (`IntersectionObserver`, `aria-current`) e foco visível no teclado (`:focus-visible`)
- [x] P3.15 foto hospedada em `public/profile.jpg` com `preload`
- [x] P3.19 limpeza (`vite.svg`, regra `.logo`) · P3.20 playground em `React.lazy` (chunk próprio de ~21 kB)
- [x] Acessibilidade: link "Pular para o conteúdo", `<main>`, `scroll-margin` sob o menu fixo, `prefers-reduced-motion`,
      texto escuro nos botões azuis (branco sobre `#569cd6` dava ~2,9:1, reprovava WCAG AA)
- [x] SEO: JSON-LD `Person`, `robots.txt`, `sitemap.xml`, `twitter:*`, `og:image` local
- [x] Rodapé com cores do tema, i18n e links (GitHub, LinkedIn, e-mail)
- [x] P2.9 novo hero e tema aprovados: tema escuro e claro com botão no menu, detecção automática de tema e idioma
      (`navigator.languages` em ordem), animações listadas em 5. Convenções
- [ ] Cases dos projetos (problema → papel → resultado), botão "Baixar CV": dependem de [INSUMO]

### Rodada 3 (2026-12-29)

- [x] P3.16 testes: Vitest para o mock da API, os parsers do playground e o client de contato; smoke test com
      Playwright (`e2e/`: largura no celular, criar transação, validação do formulário)
- [x] P3.17 CI no GitHub Actions: lint + build + testes
- [x] P3.14 `public/og-image.png` 1200×630 e `twitter:card` grande
- [x] P3.18 Vercel Web Analytics com eventos `cta_contact`, `contact_submit` e `playground_request`
      ([CONFIG] ativar Web Analytics no projeto da Vercel; eventos customizados exigem plano Pro)
- [x] P1.7 (parte de código) Vue entrou na stack do hero. Continua [INSUMO]: Python e PostgreSQL não aparecem no "Sobre"

---

## 7. Propostas de melhoria (por impacto)

Legenda: **[CÓDIGO]** dá para fazer sem depender de ninguém · **[INSUMO]** precisa de conteúdo ou decisão do Matheus ·
**[CONFIG]** é feito fora do código (Vercel, GitHub, serviços).

### P0 — Publicar o que já foi corrigido

1. **[CONFIG] Commit e deploy das correções da seção 6.** Até lá, o site em produção continua com o formulário quebrado.
   _Pronto quando:_ em produção o formulário funciona, o e-mail está certo e o playground mostra o modo demo.
2. **[CONFIG] Endpoint do formulário.** Criar uma conta grátis no Formspree (ou ativar o FormSubmit) e definir
   `VITE_CONTACT_ENDPOINT` na Vercel, para receber as mensagens sem depender do app de e-mail do visitante.
   _Pronto quando:_ uma mensagem de teste chega no e-mail.

### P1 — Prova de senioridade (o que o recrutador mais procura)

3. **[INSUMO + CÓDIGO] Seção "Experiência".** Linha do tempo com empresa, cargo, período e 1 ou 2 resultados com números
   (ex.: "reduzi o tempo de resposta da API em 40%"). Dados em `src/data/experience.ts`, textos no i18n, visual de
   `git log` ou `CHANGELOG.md` para manter o tema. Entrar entre "Sobre" e "Portfólio" e no menu.
4. **[INSUMO + CÓDIGO] Currículo em PDF.** Arquivo em `public/` (`cv-matheus-feltrin-pt.pdf` e `-en.pdf`), com botão
   "Baixar CV" no hero e no contato, escolhendo o arquivo pelo idioma.
5. **[INSUMO + CÓDIGO] Mais projetos, em formato de case.** Hoje há 1 projeto para "+7 anos". Cada card deveria dizer:
   problema → o que ele fez (papel) → stack → resultado. Ampliar `Project` com `role`, `problem` e `outcome`
   (traduzidos). Priorizar projetos que provem Go, Python, PostgreSQL e React Native, que aparecem na stack sem nenhum projeto.
6. **[CONFIG] Publicar a Transactions API** (Render, Fly.io, Railway ou a própria Vercel) e trocar o modo demo pela API real
   (ver 4). Ligar o link "Código" do playground ao repositório da API e mostrar o Swagger.
7. **[CÓDIGO] Alinhar a stack com o "Sobre".** Vue aparece no texto, mas não na stack; Go, Python e PostgreSQL estão na
   stack, mas não em nenhum projeto. Decidir a lista final ([INSUMO]) e mantê-la num só lugar (`src/data/stack.ts`).

### P2 — Clareza e conversão

8. **[INSUMO + CÓDIGO] Proposta de valor específica.** Trocar "aplicações modernas, APIs robustas" por para quem ele trabalha e
   que resultado entrega (ex.: "Tiro MVPs do papel em semanas, com API, web e app mobile"). Arquivo: chave `hero.description`.
9. **[CÓDIGO] Hero menos clichê.** O bloco `const developer = {}` ocupa a área mais valiosa com sintaxe. Proposta: nome e cargo
   em texto grande e legível, proposta de valor logo abaixo e a estética de código como detalhe (rótulos, comentários).
   É uma decisão de design: validar com o Matheus antes.
10. **[CÓDIGO] Títulos das seções legíveis.** `README.md`, `portfolio()` e `contact.send()` funcionam como rótulo, mas quem só
    passa o olho precisa de "Sobre", "Projetos" e "Contato". Manter o rótulo pequeno em mono e colocar o título em texto normal.
11. **[INSUMO] Prova social.** 1 a 3 depoimentos reais de clientes ou colegas, com nome e cargo (com autorização).
12. **[CÓDIGO] Item ativo no menu.** Destacar a seção visível com `IntersectionObserver` e mostrar o estado de foco no teclado.

### P3 — Técnico, SEO e performance

13. **[CONFIG] Domínio próprio** (ex.: `matheusfeltrin.dev`) e repositório e projeto Vercel sem o erro "portifolio".
    Depois, atualizar `canonical` e `og:url` no `index.html`.
14. **[CÓDIGO] Imagem de prévia 1200×630** em `public/og-image.png` (hoje usa o avatar do GitHub, que fica pequeno e quadrado).
15. **[CÓDIGO] Foto hospedada no projeto** (`public/profile.webp`, ~400px) no lugar de `github.com/theusfeltrin.png`,
    que carrega depois do resto e depende de outro domínio. Basta trocar `profile.photoUrl`.
16. **[CÓDIGO] Testes.** Vitest para `mock-transactions.ts` (idempotência, 422, paginação, isolamento), para os parsers
    de `endpoints.ts` e para `contact-client.ts`. Um smoke test com Playwright (carregar, criar transação, validar o
    formulário, checar a largura no mobile).
17. **[CONFIG] CI no GitHub Actions:** `lint` + `build` + testes em cada PR.
18. **[CÓDIGO] Analytics** (Vercel Web Analytics) com eventos para cliques em "Entrar em contato", envio do formulário,
    "Baixar CV" e requisições no playground, para medir conversão.
19. **[CÓDIGO] Limpeza:** apagar `public/vite.svg`, formatar `App.css` com o Prettier e remover a regra `.logo` que
    sobrou do template.
20. **[CÓDIGO] Dividir o bundle do playground** (`React.lazy` ao chegar na seção) para reduzir o JS inicial (~315 kB, ~102 kB gzip).
