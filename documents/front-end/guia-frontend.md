# Guia do Front-end — UniPay Fintech

Este documento explica **como o front-end está organizado**, **como ele conversa com o back-end** (Controllers em `documents/back-edn/`) e **onde mexer** quando você precisar alterar telas, serviços ou integração com a API.

O projeto foi pensado para ser **simples e objetivo**: poucas camadas, nomes claros e uma função por arquivo de serviço.

---

## 1. Visão geral

| Item | Valor |
|------|--------|
| Framework | Next.js 16 (App Router) |
| Linguagem | TypeScript |
| Estilo | CSS por página/componente + variáveis em `src/app/global.css` |
| API | Spring Boot em `http://localhost:8080` (configurável) |
| Sessão | `localStorage` — **sem JWT**; após login o objeto `Usuario` fica salvo no navegador |

### Fluxo de dados (resumido)

```
Página (src/app/...)
    ↓ chama
Serviço (src/services/...)
    ↓ usa
fetchApi (src/services/api.ts)
    ↓ HTTP JSON
Back-end (Controllers documentados em documents/back-edn/)
```

Respostas “cruas” da API passam por **mappers** (`src/lib/mappers.ts`) e viram tipos **simples** usados nas telas (`src/types/`).

---

## 2. Estrutura de pastas

```
src/
├── app/                    # Rotas (cada pasta = uma URL)
│   ├── page.tsx            # Home (/)
│   ├── login/              # Login (/login)
│   ├── recebedor/          # Seja recebedor (/recebedor) — placeholder
│   ├── campanhas/          # Minhas campanhas (/campanhas)
│   │   ├── nova/           # Criar campanha (/campanhas/nova)
│   │   └── [id]/           # Detalhe (/campanhas/123)
│   ├── global.css          # Cores e tokens do design system
│   └── layout.tsx          # Layout global + Navbar
│
├── components/             # UI reutilizável
│   ├── Buttons/
│   ├── Inputs/
│   ├── Select/
│   ├── Textarea/
│   ├── Modal/
│   ├── CampanhaCard/
│   ├── Navbar/
│   └── PageLoading/
│
├── services/               # Chamadas HTTP à API
│   ├── api.ts              # fetch centralizado + tratamento de erro
│   ├── auth.ts             # localStorage do usuário logado
│   ├── usuario.ts
│   ├── recebedor.ts
│   ├── chavePix.ts
│   └── campanha.ts
│
├── types/                  # Tipos usados nas telas
│   ├── usuario.ts
│   ├── campanha.ts
│   ├── recebedor.ts
│   ├── chavePix.ts
│   └── api.ts              # Formato exato do JSON do back-end
│
├── lib/
│   └── mappers.ts          # Converte API → tipos do front
│
├── hooks/
│   └── useRequireAuth.ts   # Redireciona para /login se não logado
│
└── utils/
    └── moeda.ts            # formatarMoeda, progresso da campanha
```

Documentação do back-end (contrato da API):

- `documents/back-edn/usuario-controller.md`
- `documents/back-edn/recebedor-controller.md`
- `documents/back-edn/chave-pix-controller.md`
- `documents/back-edn/campanha-controller.md`

---

## 3. Configuração de ambiente

Arquivo `.env.local` na raiz do projeto:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
```

| Variável | Função |
|----------|--------|
| `NEXT_PUBLIC_API_URL` | URL base do Spring Boot. Todas as rotas dos serviços são relativas a ela. |

**Importante:** o front-end **não usa mais mock local** para campanhas/recebedor. É necessário o back-end rodando para login, cadastro e campanhas funcionarem de ponta a ponta.

Para subir o front:

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000`.

---

## 4. Camada de API (`src/services/api.ts`)

Toda requisição passa por `fetchApi<T>(caminho, opcoes?)`.

- Monta a URL: `API_URL + caminho`
- Envia `Content-Type: application/json`
- Respostas **204** (DELETE) retornam `undefined`
- Erros leem o campo `message` (ou `mensagem`) do JSON e lançam `Error` com esse texto

Exemplo de uso nos serviços:

```ts
const lista = await fetchApi<CampanhaApi[]>(`/campanhas?idUsuario=${id}`)
```

Nas páginas, capture o erro assim:

```ts
try {
  await criarCampanha(dados)
} catch (erro) {
  const texto = erro instanceof Error ? erro.message : "Erro desconhecido"
  setErroForm(texto)
}
```

---

## 5. Autenticação e sessão

O back-end **não devolve token JWT**. O fluxo é:

1. `POST /login` com `{ email, senha }`
2. Resposta `200` com objeto `Usuario` (inclui `senha` — **não exibir na UI**)
3. O front mapeia para `Usuario` de sessão **sem senha** e salva em `localStorage`

Arquivo: `src/services/auth.ts`

| Função | O que faz |
|--------|-----------|
| `getUsuario()` | Lê usuário logado ou `null` |
| `saveUsuario(usuario)` | Grava após login/cadastro |
| `logout()` | Remove sessão |
| `isLoggedIn()` | `true` se há usuário salvo |

Hook: `src/hooks/useRequireAuth.ts`

- Usado nas páginas protegidas (`/campanhas`, `/campanhas/nova`, etc.)
- Se não houver usuário → redireciona para `/login`
- Retorna `pronto: boolean` — só renderize o conteúdo quando `pronto === true`

### Campo `id` do usuário

Na API o campo é `id`. No front (sessão) também usamos `id` (antes era `idUsuario`).

Use `getUsuario()!.id` em filtros como `?idUsuario=` nas rotas de campanha e recebedor.

---

## 6. Mapeamento API → Front (`src/lib/mappers.ts`)

O back-end devolve objetos aninhados (`recebedor`, `chavePix`, `usuario`). As telas usam estrutura **plana** e nomes estáveis.

| API (back-end) | Front (após mapper) |
|----------------|---------------------|
| `id` | `id` |
| `chavePix.chaveValor` | `chaveValor` |
| `chavePix.tipoChavePix` | `tipoChavePix` |
| `status` (boolean) | `status` — `true` = em andamento, `false` = encerrada |
| `recebedor.id` | `idRecebedor` (em `Campanha`) |

**Status da campanha:** não use mais strings `EM_ANDAMENTO` / `ENCERRADA`. Use `campanha.status === true` ou o helper `labelStatusCampanha(status)` em `src/types/campanha.ts`.

---

## 7. Serviços e rotas alinhadas ao back-end

### 7.1 Usuário — `src/services/usuario.ts`

| Função front | Método | Rota back-end | Doc |
|--------------|--------|---------------|-----|
| `login(email, senha)` | POST | `/login` | usuario-controller.md |
| `cadastrarUsuario(dados)` | POST | `/usuarios` | RF01 |
| `buscarUsuario(id)` | GET | `/usuarios/{id}` | RF07 |

Body cadastro: `{ nome, email, cpf, senha }` — CPF **11 dígitos**, sem máscara.

### 7.2 Recebedor — `src/services/recebedor.ts`

| Função front | Método | Rota back-end |
|--------------|--------|---------------|
| `listarRecebedoresDoUsuario(idUsuario)` | GET | `/recebedores?idUsuario={id}` |
| `buscarRecebedor(id)` | GET | `/recebedores/{id}` |
| `cadastrarRecebedor(dados)` | POST | `/recebedores` |

Body criação PF:

```json
{ "idUsuario": 1, "tipoRecebedor": "PF" }
```

Body criação PJ: incluir `nomeFantasia`, `razaoSocial`, `cnpj`.

**Regra RF03:** para criar campanha o usuário precisa de **ao menos um recebedor**. A página `/campanhas/nova` chama `listarRecebedoresDoUsuario` e, se a lista for vazia, mostra bloqueio com link para `/recebedor`.

### 7.3 Chave Pix — `src/services/chavePix.ts`

| Função front | Método | Rota back-end |
|--------------|--------|---------------|
| `listarChavesDoRecebedor(idRecebedor)` | GET | `/chaves-pix?idRecebedor={id}` |
| `cadastrarChavePix(dados)` | POST | `/chaves-pix` |

Body criação:

```json
{
  "idRecebedor": 10,
  "tipoChavePix": "EMAIL",
  "chaveValor": "loja@maria.com"
}
```

O back-end **não valida formato** da chave — o front deve validar (CPF 11 dígitos, e-mail, etc.) antes de enviar.

### 7.4 Campanha — `src/services/campanha.ts`

| Função front | Método | Rota back-end |
|--------------|--------|---------------|
| `listarCampanhasDoUsuario(idUsuario)` | GET | `/campanhas?idUsuario={id}` |
| `buscarCampanha(id)` | GET | `/campanhas/{id}` |
| `criarCampanha(dados)` | POST | `/campanhas` |
| `atualizarCampanha(id, dados)` | PUT | `/campanhas/{id}` |
| `excluirCampanha(id)` | DELETE | `/campanhas/{id}` |

Body criação (`CriarCampanhaRequest`):

```json
{
  "idRecebedor": 10,
  "idChavePix": 100,
  "nome": "Reforma do telhado",
  "descricao": "Texto opcional",
  "valorMeta": 5000.00,
  "dataInicio": "2026-06-01",
  "dataFim": "2026-08-31",
  "capaUrl": "https://exemplo.com/capa.jpg"
}
```

- `status` e `valorArrecadado` **não** são enviados na criação — o back-end define `status: true` e `valorArrecadado: 0`.
- `capaUrl` deve ser **URL pública** (até 500 caracteres). Upload de arquivo não é feito pelo back-end; use um serviço externo (S3, Cloudinary) ou informe o link manualmente.

---

## 8. Páginas (rotas) — o que cada uma faz

### `/` — Home (`src/app/page.tsx`)

Placeholder. Ponto de entrada após login.

### `/login` — Login (`src/app/login/page.tsx`)

- Formulário e-mail + senha
- `login()` → `saveUsuario()` → redireciona para `/`
- Classe `login-active` no `body` esconde a Navbar
- **Não** guarda nem exibe a senha retornada pela API

### `/recebedor` — Seja recebedor (`src/app/recebedor/page.tsx`)

Placeholder. Implementação futura: formulário PF/PJ + `POST /recebedores` + cadastro de chaves Pix.

### `/campanhas` — Minhas campanhas (`src/app/campanhas/page.tsx`)

1. `useRequireAuth()`
2. `listarCampanhasDoUsuario(usuario.id)`
3. Grid de `CampanhaCard` com link para `/campanhas/{id}`
4. Botão “Criar campanha” → `/campanhas/nova`

Estilos: `campanhas.css`.

### `/campanhas/nova` — Criar campanha (`src/app/campanhas/nova/page.tsx`)

Fluxo em **2 etapas**:

| Etapa | Campos | Validação |
|-------|--------|-----------|
| 1 | Nome, valor meta, chave Pix, data fim | Data fim ≥ hoje (fuso local) |
| 2 | Categoria (só UI), URL da capa, descrição | Categoria obrigatória no front; **não vai para a API** |

Ao clicar em **Criar**:

1. `POST /campanhas` com body unificado
2. Modal de sucesso: “Ver campanha” ou “Voltar ao início”

Pré-requisitos carregados no `useEffect`:

- `GET /recebedores?idUsuario=...`
- `GET /chaves-pix?idRecebedor=...` (primeiro recebedor da lista)

Estilos: `nova-campanha.css`.

### `/campanhas/[id]` — Detalhe (`src/app/campanhas/[id]/page.tsx`)

- `GET /campanhas/{id}`
- Exibe `CampanhaCard`, descrição e datas
- Edição/exclusão/encerrar: funções já existem no serviço (`atualizarCampanha`, `excluirCampanha`) — UI pode ser expandida depois

---

## 9. Componentes reutilizáveis

### `CampanhaCard` (`src/components/CampanhaCard/`)

Card da listagem conforme layout do produto:

- Imagem `capaUrl` (ou placeholder)
- Ícone de coração (`react-icons`)
- Título + badge de status (verde / rosa)
- Valor arrecadado (**verde**) + meta (**cinza**)
- Barra de progresso (`valorArrecadado / valorMeta`)

Props:

```ts
{ campanha: Campanha, href?: string }
```

### `Modal` (`src/components/Modal/`)

Overlay + caixa central. Usada após criar campanha.

Props: `aberto`, `titulo`, `children`, `onFechar?`

### Formulário (`Input`, `Select`, `Textarea`, `Button`)

Padrão visual: borda `var(--details-br)`, foco `var(--primary-clr)`, labels em `src/components/Inputs/style.css`.

`Input` aceita `min`, `step`, `inputMode` para campos numéricos e data.

---

## 10. Design system (`src/app/global.css`)

Variáveis CSS principais:

| Variável | Uso |
|----------|-----|
| `--headline-txt` | Títulos |
| `--default-txt` | Texto corpo |
| `--label-txt` | Placeholders, meta da campanha |
| `--success-txt` | Valor arrecadado |
| `--primary-clr` | Botões primários, barra de progresso |
| `--tertiary-clr` | Coração no card |
| `--details-br` | Bordas de inputs e cards |

Fonte: Poppins (configurada no `layout.tsx`).

---

## 11. Utilitários (`src/utils/moeda.ts`)

```ts
formatarMoeda(1760.5)        // "R$ 1.760,50"
calcularProgressoCampanha(arrecadado, meta)  // 0 a 100
```

---

## 12. Tabela de diferenças: documentação antiga × API atual

Se você encontrar código ou anotações antigas, use esta tabela:

| Antigo (incorreto) | Atual (correto) |
|--------------------|-----------------|
| `POST /campanhas/recebedor/{id}/chave-pix/{id}` | `POST /campanhas` com body |
| `GET /campanhas/usuario/{id}` | `GET /campanhas?idUsuario={id}` |
| `GET /recebedores/usuario/{id}` | `GET /recebedores?idUsuario={id}` |
| `GET /chaves-pix/recebedor/{id}` | `GET /chaves-pix?idRecebedor={id}` |
| `idCampanha`, `idUsuario`, `idChavePix` | `id` em cada entidade |
| `status: "EM_ANDAMENTO"` | `status: true` (boolean) |
| `chave` no ChavePix | `chaveValor` |
| `tipo` no ChavePix | `tipoChavePix` |
| Erro `mensagem` | Erro `message` (ambos tratados no `fetchApi`) |
| Upload de imagem em base64 | Campo `capaUrl` com URL http(s) |

---

## 13. Ordem de cadastro no sistema (dependências)

Para tudo funcionar no ambiente real:

```
1. POST /usuarios     (cadastro)
2. POST /login        (sessão no front)
3. POST /recebedores  (virar recebedor)
4. POST /chaves-pix   (pelo menos uma chave)
5. POST /campanhas    (criar campanha)
```

Para **excluir** (ordem inversa):

```
Campanhas → Chaves Pix → Recebedores → Usuário
```

Mensagens `409 Conflict` do back-end orientam quando ainda há vínculos.

---

## 14. Como alterar coisas comuns

### Mudar URL da API

Edite `.env.local` → `NEXT_PUBLIC_API_URL`. Reinicie `npm run dev`.

### Adicionar campo na criação de campanha

1. Confirme no `campanha-controller.md` se o campo existe no `CriarCampanhaRequest`
2. Atualize `src/types/api.ts` e `src/types/campanha.ts` se necessário
3. Ajuste `criarCampanha` em `src/services/campanha.ts`
4. Inclua o input em `src/app/campanhas/nova/page.tsx` e no objeto enviado no submit

### Mudar texto ou layout de um card

Edite `src/components/CampanhaCard/index.tsx` e `style.css`.

### Proteger nova página com login

```tsx
"use client"
import { useRequireAuth } from "@/hooks/useRequireAuth"
import PageLoading from "@/components/PageLoading"

export default function MinhaPage() {
  const pronto = useRequireAuth()
  if (!pronto) return <PageLoading />
  return <main>...</main>
}
```

### Implementar tela “Seja recebedor”

Use `documents/back-edn/recebedor-controller.md` e `chave-pix-controller.md`:

1. Listar recebedores do usuário logado
2. Form PF: `POST /recebedores` com `{ idUsuario, tipoRecebedor: "PF" }`
3. Form PJ: incluir campos da empresa
4. Após criar recebedor, form de chave: `POST /chaves-pix`
5. Tratar erros `409` (CNPJ duplicado, PF já existe)

Serviços já prontos: `cadastrarRecebedor`, `cadastrarChavePix`, `listarRecebedoresDoUsuario`, `listarChavesDoRecebedor`.

---

## 15. Categoria na criação de campanha

O select **Categoria** na etapa 2 é **apenas visual** (organização do formulário). O back-end **não possui** campo `categoria` na entidade `Campanha`. Não é enviado no `POST /campanhas`. Se o produto exigir categoria no futuro, será preciso alterar o back-end primeiro.

---

## 16. Checklist de teste manual

Com o Spring Boot em `localhost:8080`:

- [ ] Cadastrar usuário (`POST /usuarios`)
- [ ] Login e ver Navbar com usuário logado
- [ ] Criar recebedor PF ou PJ
- [ ] Cadastrar chave Pix
- [ ] Criar campanha com meta, datas e URL de capa opcional
- [ ] Ver modal de sucesso
- [ ] Listar em `/campanhas`
- [ ] Abrir detalhe `/campanhas/{id}`

Erros comuns:

| Sintoma | Causa provável |
|---------|----------------|
| “Erro ao comunicar com a API” | Back-end desligado ou URL errada em `.env.local` |
| “Recebedor não encontrado” | Usuário sem recebedor cadastrado |
| “Esta chave pix não pertence ao recebedor” | `idChavePix` não é do `idRecebedor` enviado |
| “A data de início não pode ser posterior…” | `dataFim` anterior a `dataInicio` |
| Imagem não aparece no card | `capaUrl` inválida ou não é URL http(s) pública |

---

## 17. Referência rápida de arquivos por funcionalidade

| Funcionalidade | Arquivos principais |
|----------------|---------------------|
| Login | `app/login/page.tsx`, `services/usuario.ts`, `services/auth.ts` |
| Sessão / logout | `services/auth.ts`, `components/Navbar/index.tsx` |
| Listar campanhas | `app/campanhas/page.tsx`, `services/campanha.ts` |
| Criar campanha | `app/campanhas/nova/page.tsx`, `services/campanha.ts` |
| Card de campanha | `components/CampanhaCard/` |
| Modal sucesso | `components/Modal/`, trecho final de `nova/page.tsx` |
| Contrato API | `types/api.ts`, `lib/mappers.ts`, `documents/back-edn/*.md` |

---

*Última atualização: alinhamento com os Controllers documentados em `documents/back-edn/` (rotas com query params, `POST /campanhas` unificado, `status` boolean, campos `id` e `chaveValor`).*
