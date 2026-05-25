# CampanhaController

Controller responsável pelo CRUD de campanhas de arrecadação. Cobre os requisitos funcionais **RF03 (Criar campanha)**, **RF05 (Minhas campanhas)** e **RF06 (Visualização/edição/exclusão)**.

- **Arquivo**: `src/main/java/br/com/unipay/unipay/controller/CampanhaController.java`
- **Service**: `CampanhaService`
- **Entidade**: `Campanha` (tabela `TB_CAMPANHA`)

## Resumo das rotas

| Verbo | Caminho | Descrição | Status sucesso |
|---|---|---|---|
| GET | `/campanhas` | Lista campanhas (filtros opcionais `idRecebedor` ou `idUsuario`) | `200 OK` |
| GET | `/campanhas/{id}` | Busca campanha por ID | `200 OK` |
| POST | `/campanhas` | Cria nova campanha | `201 Created` |
| PUT | `/campanhas/{id}` | Atualiza campanha | `200 OK` |
| DELETE | `/campanhas/{id}` | Exclui campanha | `204 No Content` |

## Schema do recurso

```json
{
  "id": 500,
  "chavePix": {
    "id": 100,
    "tipoChavePix": "EMAIL",
    "recebedor": { "id": 10, "usuario": { "...": "..." }, "tipoRecebedor": "PJ", "nomeFantasia": "Loja da Maria", "razaoSocial": "Maria Silva ME", "cnpj": "12345678000199" },
    "chaveValor": "loja@maria.com"
  },
  "recebedor": {
    "id": 10,
    "usuario": { "id": 1, "nome": "Maria Silva", "email": "maria@exemplo.com", "cpf": "12345678901", "senha": "...", "dataCadastro": "2026-05-25" },
    "tipoRecebedor": "PJ",
    "nomeFantasia": "Loja da Maria",
    "razaoSocial": "Maria Silva ME",
    "cnpj": "12345678000199"
  },
  "nome": "Reforma do telhado",
  "descricao": "Estamos arrecadando fundos para reforma do telhado da nossa loja.",
  "valorMeta": 5000.00,
  "valorArrecadado": 0.00,
  "dataInicio": "2026-06-01",
  "dataFim": "2026-08-31",
  "capaUrl": "https://exemplo.com/capa.jpg",
  "status": true
}
```

| Campo | Tipo | Observações |
|---|---|---|
| `id` | Long | Gerado pelo banco (sequence `SEQ_CAMPANHA`). |
| `chavePix` | ChavePix | Chave Pix do recebedor que receberá doações. |
| `recebedor` | Recebedor | Recebedor dono da campanha. |
| `nome` | String | Obrigatório, até 120 chars. |
| `descricao` | String | Opcional, até 1000 chars. |
| `valorMeta` | BigDecimal | Obrigatório, mínimo `0.01`, precisão 12,2. |
| `valorArrecadado` | BigDecimal | Preenchido pelo backend como `0.00` no cadastro. **Não editável por nenhuma rota atual.** |
| `dataInicio` | LocalDate | Obrigatório, ISO `YYYY-MM-DD`. |
| `dataFim` | LocalDate | Obrigatório, ISO `YYYY-MM-DD`. Deve ser **≥** `dataInicio`. |
| `capaUrl` | String | Opcional, URL da imagem de capa, até 500 chars. |
| `status` | Boolean | `true` = **em andamento**, `false` = **encerrada**. Definido como `true` no cadastro. |

> A coluna `status` no DTO `Campanha` é serializada como `status` por causa do getter `isStatus()` — alguns serializadores podem usar `status` (Jackson normalmente serializa pela presença do field). Use sempre `status` como nome do campo no JSON, conforme exemplos.

> Não há (ainda) rota para registrar doações — o `valorArrecadado` fica sempre em `0.00` até que seja implementado.

---

## `GET /campanhas`

Lista campanhas. Aceita dois filtros mutuamente excludentes.

### Request

| Query param | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `idRecebedor` | Long | não | Lista apenas campanhas deste recebedor. |
| `idUsuario` | Long | não | Lista todas as campanhas dos recebedores deste usuário. |

> Se ambos forem enviados, **`idRecebedor` tem prioridade** (a ordem de checagem é: `idRecebedor` → `idUsuario` → todas).

```
GET http://localhost:8080/campanhas
GET http://localhost:8080/campanhas?idRecebedor=10
GET http://localhost:8080/campanhas?idUsuario=1
```

### Response 200

```json
[
  {
    "id": 500,
    "chavePix": { "id": 100, "tipoChavePix": "EMAIL", "chaveValor": "loja@maria.com", "recebedor": { "...": "..." } },
    "recebedor": { "id": 10, "usuario": { "...": "..." }, "tipoRecebedor": "PJ", "nomeFantasia": "Loja da Maria", "razaoSocial": "Maria Silva ME", "cnpj": "12345678000199" },
    "nome": "Reforma do telhado",
    "descricao": "Estamos arrecadando fundos...",
    "valorMeta": 5000.00,
    "valorArrecadado": 0.00,
    "dataInicio": "2026-06-01",
    "dataFim": "2026-08-31",
    "capaUrl": "https://exemplo.com/capa.jpg",
    "status": true
  }
]
```

> Lista vazia (`[]`) quando não há campanhas para o filtro.

---

## `GET /campanhas/{id}`

Busca campanha por ID (RF06 — visualização).

### Request

```
GET http://localhost:8080/campanhas/500
```

### Response 200

Mesmo schema apresentado acima.

### Erros

| Status | Quando | `message` |
|---|---|---|
| 404 | ID não existe | `"Campanha não encontrada com o id: {id}"` |

---

## `POST /campanhas`

Cria uma nova campanha (RF03).

### Request

Body (`CriarCampanhaRequest`):

```json
{
  "idRecebedor": 10,
  "idChavePix": 100,
  "nome": "Reforma do telhado",
  "descricao": "Estamos arrecadando fundos para reforma do telhado da nossa loja.",
  "valorMeta": 5000.00,
  "dataInicio": "2026-06-01",
  "dataFim": "2026-08-31",
  "capaUrl": "https://exemplo.com/capa.jpg"
}
```

| Campo | Tipo | Validação |
|---|---|---|
| `idRecebedor` | Long | `@NotNull` |
| `idChavePix` | Long | `@NotNull` |
| `nome` | String | `@NotBlank` |
| `descricao` | String | Opcional. |
| `valorMeta` | BigDecimal | `@NotNull`, `@DecimalMin("0.01")` |
| `dataInicio` | LocalDate | `@NotNull` |
| `dataFim` | LocalDate | `@NotNull` |
| `capaUrl` | String | Opcional. Deve ser uma URL acessível pelo navegador (não é validada no backend). |

> `status` e `valorArrecadado` **não** são enviados pelo client — o backend preenche `status = true` e `valorArrecadado = 0.00`.

### Response 201

```json
{
  "id": 500,
  "chavePix": { "id": 100, "...": "..." },
  "recebedor": { "id": 10, "...": "..." },
  "nome": "Reforma do telhado",
  "descricao": "Estamos arrecadando fundos...",
  "valorMeta": 5000.00,
  "valorArrecadado": 0.00,
  "dataInicio": "2026-06-01",
  "dataFim": "2026-08-31",
  "capaUrl": "https://exemplo.com/capa.jpg",
  "status": true
}
```

### Regras de negócio

1. O **`idRecebedor` deve existir** → `404` (`"Recebedor não encontrado com id: {id}"`).
2. O **`idChavePix` deve existir** → `404` (`"Chave Pix não encontrada com o id: {id}"`).
3. A **chave Pix deve pertencer ao recebedor informado** (`chavePix.recebedor.id == idRecebedor`). Caso contrário → `400 Bad Request` (`RegraNegocioException`) com `"Esta chave pix não pertence ao recebedor informado."`.
4. **`dataInicio` deve ser ≤ `dataFim`**. Caso contrário → `400 Bad Request` com `"A data de início não pode ser posterior à data de fim."`.
5. **Status inicial** = `true` (em andamento).
6. **`valorArrecadado` inicial** = `0.00`.
7. RF03 — _"Somente usuários recebedores podem criar uma campanha"_: como o cadastro exige `idRecebedor`, isso já é garantido pelo modelo (não há rota para criar campanha sem informar recebedor). **O frontend** deve garantir que o usuário logado tenha pelo menos um recebedor antes de exibir o formulário.

### Erros

| Status | Quando | `message` |
|---|---|---|
| 400 | Falha de Bean Validation | `errors[]` |
| 400 | Chave Pix não pertence ao recebedor | `"Esta chave pix não pertence ao recebedor informado."` |
| 400 | `dataInicio > dataFim` | `"A data de início não pode ser posterior à data de fim."` |
| 404 | `idRecebedor` inexistente | `"Recebedor não encontrado com id: {id}"` |
| 404 | `idChavePix` inexistente | `"Chave Pix não encontrada com o id: {id}"` |

---

## `PUT /campanhas/{id}`

Atualiza campanha (RF06 — edição).

> **Não** permite trocar `recebedor`, `chavePix` nem `valorArrecadado`. Para mudar a chave Pix associada, é necessário excluir e recriar a campanha.

### Request

Path param: `id` (Long).

Body (`AtualizarCampanhaRequest`):

```json
{
  "nome": "Reforma do telhado da loja",
  "descricao": "Atualizamos as informações sobre o orçamento.",
  "valorMeta": 6000.00,
  "dataInicio": "2026-06-01",
  "dataFim": "2026-09-30",
  "capaUrl": "https://exemplo.com/nova-capa.jpg",
  "status": false
}
```

| Campo | Tipo | Validação |
|---|---|---|
| `nome` | String | `@NotBlank` |
| `descricao` | String | Opcional. |
| `valorMeta` | BigDecimal | `@NotNull`, `@DecimalMin("0.01")` |
| `dataInicio` | LocalDate | `@NotNull` |
| `dataFim` | LocalDate | `@NotNull` |
| `capaUrl` | String | Opcional. |
| `status` | Boolean | `@NotNull`. `true` = em andamento, `false` = encerrada. |

### Response 200

Schema completo da campanha atualizada.

### Regras de negócio

1. **Campanha deve existir** → `404` caso contrário.
2. **`dataInicio` deve ser ≤ `dataFim`** → `400` caso contrário.
3. **Encerrar campanha** (RF06): definir `status = false` no payload. O backend não checa data — encerrar antes do `dataFim` é permitido.
4. **Reabrir campanha**: definir `status = true`. Não há restrição.
5. `valorArrecadado` é ignorado (não está no DTO).

### Erros

| Status | Quando | `message` |
|---|---|---|
| 400 | Falha de Bean Validation | `errors[]` |
| 400 | `dataInicio > dataFim` | `"A data de início não pode ser posterior à data de fim."` |
| 404 | ID inexistente | `"Campanha não encontrada com o id: {id}"` |

---

## `DELETE /campanhas/{id}`

Exclui uma campanha (RF06 — exclusão).

### Request

```
DELETE http://localhost:8080/campanhas/500
```

### Response 204

Sem corpo.

### Regras de negócio

- Não há dependências bloqueantes — a campanha é a "folha" da árvore (`Usuário → Recebedor → ChavePix → Campanha`).
- O backend verifica que a campanha existe (`404` caso contrário) e em seguida exclui.

### Erros

| Status | Quando | `message` |
|---|---|---|
| 404 | ID inexistente | `"Campanha não encontrada com o id: {id}"` |

---

## Fluxos típicos para o frontend

### Tela "Criar campanha" (RF03)

1. Verificar se o usuário logado tem pelo menos um recebedor: `GET /recebedores?idUsuario={idUsuarioLogado}`.
   - Se a lista estiver vazia → redirecionar para "Seja recebedor".
2. Carregar os recebedores do usuário e, para o recebedor selecionado, carregar as chaves Pix disponíveis: `GET /chaves-pix?idRecebedor={idRecebedor}`.
3. Form com: select de recebedor, select de chave Pix (filtrado pelo recebedor), `nome`, `descricao`, `valorMeta`, `dataInicio`, `dataFim`, `capaUrl`.
4. `POST /campanhas`.
5. Em `400` com `"Esta chave pix não pertence ao recebedor informado."`, recarregar opções (algo está inconsistente no estado do form).

### Tela "Minhas campanhas" (RF05)

1. `GET /campanhas?idUsuario={idUsuarioLogado}` para listar todas as campanhas dos recebedores do usuário.
2. Para cada item, mostrar `nome`, `capaUrl`, `valorMeta`, `valorArrecadado`, `dataInicio`, `dataFim`, `status` (badge "Em andamento" / "Encerrada").
3. Calcular progresso no front: `valorArrecadado / valorMeta`.

### Tela "Detalhes da campanha" (RF06)

1. `GET /campanhas/{id}` para preencher.
2. Form de edição: ao salvar, `PUT /campanhas/{id}` com todos os campos editáveis.
3. Botão "Encerrar campanha" → `PUT /campanhas/{id}` com `status = false` (e manter os demais campos).
4. Botão "Excluir campanha" → `DELETE /campanhas/{id}`. Após `204`, voltar para "Minhas campanhas".

## Dependências entre rotas

- **Pré-requisitos**: um `Usuario` → um `Recebedor` → uma `ChavePix` desse recebedor.
- A campanha é a "folha" da árvore: pode ser excluída sem dependências.
- Para excluir uma `ChavePix` ou um `Recebedor`, é preciso primeiro excluir suas campanhas.

## Pontos não implementados (notas para o produto)

- **Doação**: não existe rota para registrar uma doação ou incrementar `valorArrecadado`. Hoje o campo fica sempre `0.00`.
- **Encerramento automático**: ao atingir `dataFim`, o backend **não** altera `status` automaticamente. Se o produto exigir, é necessário um agendamento (`@Scheduled`) ou tratar no frontend ao listar (`new Date() > dataFim → "encerrada"`).
- **Upload de imagem**: `capaUrl` é apenas uma URL — o upload deve ser feito em outro serviço (S3, Cloudinary etc.) e a URL pública gravada aqui.
