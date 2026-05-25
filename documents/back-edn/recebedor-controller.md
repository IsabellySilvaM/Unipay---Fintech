# RecebedorController

Controller responsável pelo cadastro do **usuário como recebedor** (PF ou PJ). Cobre o requisito funcional **RF04 (Seja recebedor)** e parte do **RF07 (Perfil — recebedor)**.

- **Arquivo**: `src/main/java/br/com/unipay/unipay/controller/RecebedorController.java`
- **Service**: `RecebedorService`
- **Entidade**: `Recebedor` (tabela `TB_RECEBEDOR`)

## Resumo das rotas

| Verbo | Caminho | Descrição | Status sucesso |
|---|---|---|---|
| GET | `/recebedores` | Lista todos os recebedores (com filtro opcional `idUsuario`) | `200 OK` |
| GET | `/recebedores/{id}` | Busca recebedor por ID | `200 OK` |
| POST | `/recebedores` | Cadastra novo recebedor | `201 Created` |
| PUT | `/recebedores/{id}` | Atualiza recebedor | `200 OK` |
| DELETE | `/recebedores/{id}` | Exclui recebedor | `204 No Content` |

## Schema do recurso

```json
{
  "id": 10,
  "usuario": {
    "id": 1,
    "nome": "Maria Silva",
    "email": "maria@exemplo.com",
    "cpf": "12345678901",
    "senha": "minhasenha",
    "dataCadastro": "2026-05-25"
  },
  "tipoRecebedor": "PJ",
  "nomeFantasia": "Loja da Maria",
  "razaoSocial": "Maria Silva ME",
  "cnpj": "12345678000199"
}
```

| Campo | Tipo | Observações |
|---|---|---|
| `id` | Long | Gerado pelo banco (sequence `SEQ_RECEBEDOR`). |
| `usuario` | Usuario | Objeto completo do usuário dono do recebedor. |
| `tipoRecebedor` | enum | `"PF"` ou `"PJ"`. Obrigatório. |
| `nomeFantasia` | String | Até 120 chars. **Obrigatório para PJ**; `null` para PF. |
| `razaoSocial` | String | Até 120 chars. **Obrigatório para PJ**; `null` para PF. |
| `cnpj` | String | Até 14 chars, único. **Obrigatório para PJ**; `null` para PF. |

> Os dados pessoais (nome, e-mail, CPF) vêm do `Usuario` referenciado — **não** são duplicados no recebedor.

---

## `GET /recebedores`

Lista recebedores. Aceita um filtro opcional por usuário.

### Request

| Query param | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `idUsuario` | Long | não | Se informado, retorna apenas recebedores deste usuário. |

```
GET http://localhost:8080/recebedores
GET http://localhost:8080/recebedores?idUsuario=1
```

### Response 200 — sem filtro

```json
[
  {
    "id": 10,
    "usuario": { "id": 1, "nome": "Maria Silva", "email": "maria@exemplo.com", "cpf": "12345678901", "senha": "...", "dataCadastro": "2026-05-25" },
    "tipoRecebedor": "PF",
    "nomeFantasia": null,
    "razaoSocial": null,
    "cnpj": null
  },
  {
    "id": 11,
    "usuario": { "id": 1, "nome": "Maria Silva", "email": "maria@exemplo.com", "cpf": "12345678901", "senha": "...", "dataCadastro": "2026-05-25" },
    "tipoRecebedor": "PJ",
    "nomeFantasia": "Loja da Maria",
    "razaoSocial": "Maria Silva ME",
    "cnpj": "12345678000199"
  }
]
```

### Response 200 — com `idUsuario`

Mesmo formato, filtrado pelo `usuario.id`. Lista vazia (`[]`) quando o usuário não tem recebedores.

> Útil em RF07 (perfil) e na verificação "este usuário já é recebedor?" antes de exibir a opção de criar campanha (RF03).

---

## `GET /recebedores/{id}`

Busca recebedor por ID.

### Request

```
GET http://localhost:8080/recebedores/10
```

### Response 200

```json
{
  "id": 10,
  "usuario": { "id": 1, "nome": "Maria Silva", "email": "maria@exemplo.com", "cpf": "12345678901", "senha": "...", "dataCadastro": "2026-05-25" },
  "tipoRecebedor": "PJ",
  "nomeFantasia": "Loja da Maria",
  "razaoSocial": "Maria Silva ME",
  "cnpj": "12345678000199"
}
```

### Erros

| Status | Quando | `message` |
|---|---|---|
| 404 | ID não existe | `"Recebedor não encontrado com id: {id}"` |

---

## `POST /recebedores`

Cadastra um novo recebedor para um usuário existente (RF04).

### Request

Body (`CriarRecebedorRequest`):

**Pessoa Física (PF):**

```json
{
  "idUsuario": 1,
  "tipoRecebedor": "PF"
}
```

**Pessoa Jurídica (PJ):**

```json
{
  "idUsuario": 1,
  "tipoRecebedor": "PJ",
  "nomeFantasia": "Loja da Maria",
  "razaoSocial": "Maria Silva ME",
  "cnpj": "12345678000199"
}
```

| Campo | Tipo | Validação |
|---|---|---|
| `idUsuario` | Long | `@NotNull` |
| `tipoRecebedor` | enum | `@NotNull`. Valores: `"PF"` ou `"PJ"`. |
| `nomeFantasia` | String | Opcional para PF; **obrigatório e não-vazio** para PJ. |
| `razaoSocial` | String | Opcional para PF; **obrigatório e não-vazio** para PJ. |
| `cnpj` | String | Opcional para PF; **obrigatório e não-vazio** para PJ. Único. |

### Response 201

Mesmo schema de `GET /recebedores/{id}`.

### Regras de negócio

1. O **`idUsuario` deve existir** — caso contrário, `404 Not Found` (`"Usuário não encontrado com id: {idUsuario}"`).
2. **Apenas um recebedor PF por usuário**. Se já existir → `409 Conflict` com `"Já existe um recebedor do tipo PF para este usuário."`.
3. PJ pode ter **vários** recebedores por usuário (modelo permite, e nada bloqueia).
4. Para **PJ**, os três campos `nomeFantasia`, `razaoSocial` e `cnpj` são **obrigatórios**:
   - Se algum vier `null`/vazio → `400 Bad Request` (`RegraNegocioException`).
5. **CNPJ único**: se já existir cadastrado em outro recebedor → `409 Conflict` com `"Este CNPJ já está cadastrado."`.
6. Para **PF**, mesmo que o client envie `nomeFantasia/razaoSocial/cnpj`, o backend **descarta** esses valores (salva `null`).

### Erros

| Status | Quando | `message` |
|---|---|---|
| 400 | Falha de Bean Validation | `errors[]` |
| 400 | PJ sem nome fantasia | `"Nome fantasia não pode estar vazio."` |
| 400 | PJ sem razão social | `"Razão social não pode estar vazia."` |
| 400 | PJ sem CNPJ | `"CNPJ não pode estar vazio."` |
| 404 | `idUsuario` inexistente | `"Usuário não encontrado com id: {id}"` |
| 409 | Já existe PF para o usuário | `"Já existe um recebedor do tipo PF para este usuário."` |
| 409 | CNPJ já cadastrado | `"Este CNPJ já está cadastrado."` |

---

## `PUT /recebedores/{id}`

Atualiza um recebedor. Permite trocar o tipo (PF↔PJ) e os dados de empresa quando PJ.

> **Não** permite trocar o usuário dono (`idUsuario`).

### Request

Path param: `id` (Long).

Body (`AtualizarRecebedorRequest`):

```json
{
  "tipoRecebedor": "PJ",
  "nomeFantasia": "Loja da Maria",
  "razaoSocial": "Maria Silva ME",
  "cnpj": "12345678000199"
}
```

Para PF, basta:

```json
{
  "tipoRecebedor": "PF"
}
```

| Campo | Validação |
|---|---|
| `tipoRecebedor` | `@NotNull` |
| `nomeFantasia`, `razaoSocial`, `cnpj` | Obrigatórios apenas quando `tipoRecebedor = "PJ"`. |

### Response 200

Schema do recebedor atualizado.

### Regras de negócio

1. **Recebedor deve existir** → `404` caso contrário.
2. **Apenas um PF por usuário**, mesmo na atualização: se mudar para `PF` e o usuário já tiver outro recebedor PF → `409` (`"Já existe um recebedor do tipo PF para este usuário."`).
3. Para **PJ**: `nomeFantasia`, `razaoSocial` e `cnpj` são obrigatórios (validação manual no service).
4. **CNPJ único**: se o novo CNPJ já existir em **outro** recebedor → `409`. Manter o próprio CNPJ no payload **não** gera conflito.
5. Ao mudar de **PJ para PF**, os campos `nomeFantasia`, `razaoSocial` e `cnpj` do recebedor são **zerados** (`null`) no banco.

### Erros

| Status | Quando | `message` |
|---|---|---|
| 400 | Validação Bean | `errors[]` |
| 400 | PJ sem nome fantasia / razão social / CNPJ | mensagens específicas |
| 404 | ID inexistente | `"Recebedor não encontrado com id: {id}"` |
| 409 | Já existe PF para o mesmo usuário | `"Já existe um recebedor do tipo PF para este usuário."` |
| 409 | CNPJ em uso por outro recebedor | `"Este CNPJ já está cadastrado."` |

---

## `DELETE /recebedores/{id}`

Exclui um recebedor.

### Request

```
DELETE http://localhost:8080/recebedores/10
```

### Response 204

Sem corpo.

### Regras de negócio

Não é possível excluir um recebedor que possua dependências:

1. **Campanhas vinculadas** → `409 Conflict` com `"Recebedor possui campanhas vinculadas. Remova-as antes."`.
2. **Chaves Pix vinculadas** → `409 Conflict` com `"Recebedor possui chaves Pix vinculadas. Remova-as antes."`.

> O frontend deve excluir primeiro **campanhas**, depois **chaves Pix**, e por fim o **recebedor**.

### Erros

| Status | Quando | `message` |
|---|---|---|
| 404 | ID inexistente | `"Recebedor não encontrado com id: {id}"` |
| 409 | Possui campanhas | `"Recebedor possui campanhas vinculadas. Remova-as antes."` |
| 409 | Possui chaves Pix | `"Recebedor possui chaves Pix vinculadas. Remova-as antes."` |

---

## Fluxos típicos para o frontend

### Tela "Seja recebedor" (RF04)

1. Ao abrir, chamar `GET /recebedores?idUsuario={idUsuarioLogado}` para descobrir se o usuário já tem recebedores.
   - Se a lista **não estiver vazia**, exibir aviso: _"Você já é recebedor"_ + listar os existentes + botão "criar novo recebedor".
2. Form de cadastro:
   - Toggle PF/PJ.
   - Em **PF**, mostrar somente confirmação dos dados pessoais (nome/e-mail/CPF vindos do usuário) — não enviar nada além de `idUsuario` e `tipoRecebedor`.
   - Em **PJ**, exibir os campos `nomeFantasia`, `razaoSocial`, `cnpj` (todos obrigatórios).
3. `POST /recebedores`.
4. Após criação, redirecionar para a tela de cadastro de **Chave Pix** (já com o `idRecebedor` em mão).

### Tela "Perfil → Recebedor" (RF07)

1. `GET /recebedores?idUsuario={idUsuarioLogado}` para listar.
2. Para cada recebedor, oferecer **editar** (`PUT /recebedores/{id}`) e **excluir** (`DELETE /recebedores/{id}`).

### Pré-requisito para "Criar campanha" (RF03)

> Somente usuários que possuem **ao menos um recebedor** podem criar campanhas. O frontend valida isso chamando `GET /recebedores?idUsuario=...` antes de mostrar o botão "Criar campanha"; se a lista estiver vazia, redirecionar para "Seja recebedor".

## Dependências entre rotas

- Para cadastrar um recebedor, é preciso um `Usuario` existente (`POST /usuarios` antes).
- O `id` retornado por `POST /recebedores` é usado em:
  - `POST /chaves-pix` (campo `idRecebedor`),
  - `POST /campanhas` (campo `idRecebedor`).
- Excluir um recebedor exige excluir antes suas **campanhas** e **chaves Pix**.
