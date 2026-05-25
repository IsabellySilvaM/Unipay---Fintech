# ChavePixController

Controller responsável pelo CRUD das chaves Pix vinculadas a um recebedor. Cobre parte do **RF04 (Seja recebedor — chave Pix)** e do **RF07 (Perfil — chave Pix)**.

- **Arquivo**: `src/main/java/br/com/unipay/unipay/controller/ChavePixController.java`
- **Service**: `ChavePixService`
- **Entidade**: `ChavePix` (tabela `TB_CHAVEPIX`)

## Resumo das rotas

| Verbo | Caminho | Descrição | Status sucesso |
|---|---|---|---|
| GET | `/chaves-pix` | Lista todas as chaves Pix (com filtro opcional `idRecebedor`) | `200 OK` |
| GET | `/chaves-pix/{id}` | Busca chave Pix por ID | `200 OK` |
| POST | `/chaves-pix` | Cadastra nova chave Pix | `201 Created` |
| PUT | `/chaves-pix/{id}` | Atualiza chave Pix | `200 OK` |
| DELETE | `/chaves-pix/{id}` | Exclui chave Pix | `204 No Content` |

## Schema do recurso

```json
{
  "id": 100,
  "tipoChavePix": "EMAIL",
  "recebedor": {
    "id": 10,
    "usuario": { "id": 1, "nome": "Maria Silva", "email": "maria@exemplo.com", "cpf": "12345678901", "senha": "...", "dataCadastro": "2026-05-25" },
    "tipoRecebedor": "PJ",
    "nomeFantasia": "Loja da Maria",
    "razaoSocial": "Maria Silva ME",
    "cnpj": "12345678000199"
  },
  "chaveValor": "loja@maria.com"
}
```

| Campo | Tipo | Observações |
|---|---|---|
| `id` | Long | Gerado pelo banco (sequence `SEQ_CHAVEPIX`). |
| `tipoChavePix` | enum | Obrigatório. Valores: `"CPF"`, `"CNPJ"`, `"EMAIL"`, `"TELEFONE"`, `"ALEATORIA"`. |
| `recebedor` | Recebedor | Objeto completo do recebedor dono da chave. |
| `chaveValor` | String | Obrigatório, até 100 chars, único em todo o sistema. |

> O backend **não** valida o formato do `chaveValor` em relação ao `tipoChavePix`. Ou seja, é possível salvar um e-mail como tipo `CPF`. **O frontend deve fazer essa validação** antes de enviar (regex de CPF, e-mail, telefone, UUID/aleatória).

---

## `GET /chaves-pix`

Lista chaves Pix. Aceita filtro opcional por recebedor.

### Request

| Query param | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `idRecebedor` | Long | não | Se informado, retorna apenas chaves deste recebedor. |

```
GET http://localhost:8080/chaves-pix
GET http://localhost:8080/chaves-pix?idRecebedor=10
```

### Response 200

```json
[
  {
    "id": 100,
    "tipoChavePix": "EMAIL",
    "recebedor": { "id": 10, "usuario": { "...": "..." }, "tipoRecebedor": "PJ", "nomeFantasia": "Loja da Maria", "razaoSocial": "Maria Silva ME", "cnpj": "12345678000199" },
    "chaveValor": "loja@maria.com"
  },
  {
    "id": 101,
    "tipoChavePix": "CNPJ",
    "recebedor": { "id": 10, "usuario": { "...": "..." }, "tipoRecebedor": "PJ", "nomeFantasia": "Loja da Maria", "razaoSocial": "Maria Silva ME", "cnpj": "12345678000199" },
    "chaveValor": "12345678000199"
  }
]
```

> Lista vazia (`[]`) quando o recebedor não tem chaves cadastradas.

> **Para listar as chaves de um usuário**, primeiro buscar seus recebedores (`GET /recebedores?idUsuario=...`) e em seguida iterar com `GET /chaves-pix?idRecebedor=...`.

---

## `GET /chaves-pix/{id}`

Busca chave Pix por ID.

### Request

```
GET http://localhost:8080/chaves-pix/100
```

### Response 200

```json
{
  "id": 100,
  "tipoChavePix": "EMAIL",
  "recebedor": { "id": 10, "usuario": { "...": "..." }, "tipoRecebedor": "PJ", "nomeFantasia": "Loja da Maria", "razaoSocial": "Maria Silva ME", "cnpj": "12345678000199" },
  "chaveValor": "loja@maria.com"
}
```

### Erros

| Status | Quando | `message` |
|---|---|---|
| 404 | ID não existe | `"Chave Pix não encontrada com o id: {id}"` |

---

## `POST /chaves-pix`

Cadastra uma nova chave Pix vinculada a um recebedor (RF04).

### Request

Body (`CriarChavePixRequest`):

```json
{
  "idRecebedor": 10,
  "tipoChavePix": "EMAIL",
  "chaveValor": "loja@maria.com"
}
```

| Campo | Tipo | Validação |
|---|---|---|
| `idRecebedor` | Long | `@NotNull` |
| `tipoChavePix` | enum | `@NotNull`. Valores: `CPF`, `CNPJ`, `EMAIL`, `TELEFONE`, `ALEATORIA`. |
| `chaveValor` | String | `@NotBlank` |

### Response 201

Schema da chave criada.

### Regras de negócio

1. O **`idRecebedor` deve existir** → `404` caso contrário (`"Recebedor não encontrado com id: {id}"`).
2. O **`chaveValor` é único em todo o sistema**, independentemente do tipo ou do recebedor → `409 Conflict` com `"Chave valor já cadastrada."`.
3. Um recebedor **pode ter múltiplas chaves** de qualquer tipo (RF04 — "O usuário pode ter mais de uma chave pix").
4. O backend **não** valida o formato do `chaveValor` em relação ao `tipoChavePix`. **Validar no frontend**:
   - `CPF`: 11 dígitos numéricos.
   - `CNPJ`: 14 dígitos numéricos.
   - `EMAIL`: regex de e-mail.
   - `TELEFONE`: formato E.164 (sugestão `+5511999999999`) ou padrão BR.
   - `ALEATORIA`: UUID v4 (32 chars + 4 hífens).

### Erros

| Status | Quando | `message` |
|---|---|---|
| 400 | Falha de Bean Validation | `errors[]` |
| 404 | `idRecebedor` inexistente | `"Recebedor não encontrado com id: {id}"` |
| 409 | Chave Pix já cadastrada | `"Chave valor já cadastrada."` |

---

## `PUT /chaves-pix/{id}`

Atualiza tipo e valor de uma chave Pix existente.

> **Não** permite trocar o recebedor (`idRecebedor`). Para isso, exclua e cadastre novamente.

### Request

Path param: `id` (Long).

Body (`AtualizarChavePixRequest`):

```json
{
  "tipoChavePix": "CNPJ",
  "chaveValor": "12345678000199"
}
```

| Campo | Validação |
|---|---|
| `tipoChavePix` | `@NotNull` |
| `chaveValor` | `@NotBlank` |

### Response 200

Schema da chave atualizada.

### Regras de negócio

1. **Chave deve existir** → `404` caso contrário.
2. **`chaveValor` único**: se o novo valor já existir em **outra** chave → `409 Conflict` com `"Chave Pix já cadastrada."`. Manter o próprio valor no payload **não** gera conflito.

### Erros

| Status | Quando | `message` |
|---|---|---|
| 400 | Validação Bean | `errors[]` |
| 404 | ID inexistente | `"Chave Pix não encontrada com o id: {id}"` |
| 409 | Valor em uso por outra chave | `"Chave Pix já cadastrada."` |

---

## `DELETE /chaves-pix/{id}`

Exclui uma chave Pix.

### Request

```
DELETE http://localhost:8080/chaves-pix/100
```

### Response 204

Sem corpo.

### Regras de negócio

Não é possível excluir uma chave que esteja vinculada a uma **campanha**:

- Se houver campanhas associadas → `409 Conflict` com `"Chave Pix possui campanhas vinculadas. Remova-as antes."`.

### Erros

| Status | Quando | `message` |
|---|---|---|
| 404 | ID inexistente | `"Chave Pix não encontrada com o id: {id}"` |
| 409 | Possui campanhas vinculadas | `"Chave Pix possui campanhas vinculadas. Remova-as antes."` |

---

## Fluxos típicos para o frontend

### Cadastro de chave Pix após criar o recebedor (RF04)

1. Após `POST /recebedores`, o frontend conhece o `idRecebedor`.
2. Mostrar form com:
   - Select de `tipoChavePix` (`CPF`, `CNPJ`, `EMAIL`, `TELEFONE`, `ALEATORIA`).
   - Input `chaveValor` (com máscara dinâmica conforme o tipo selecionado).
3. `POST /chaves-pix`.
4. Permitir adicionar **várias** chaves repetindo o passo anterior.

### Tela "Perfil → Chave Pix" (RF07)

1. `GET /recebedores?idUsuario={idUsuarioLogado}` para descobrir os recebedores.
2. Para cada recebedor, `GET /chaves-pix?idRecebedor=...` (ou um único `GET /chaves-pix` e filtrar no front).
3. Para cada chave, opções de **editar** (`PUT`) e **excluir** (`DELETE`).
4. Em caso de `409` no DELETE, exibir a mensagem orientando o usuário a remover as campanhas que usam a chave primeiro.

### Pré-requisito para "Criar campanha" (RF03)

> Para criar uma campanha o usuário escolhe uma chave Pix de um dos seus recebedores. O frontend deve carregar as chaves possíveis (`GET /chaves-pix?idRecebedor=...` para o recebedor escolhido) e validar localmente que `chavePix.recebedor.id === idRecebedor` (o backend reforça essa regra).

## Dependências entre rotas

- **Pré-requisito**: ter um `Recebedor` (cadastrado via `POST /recebedores`).
- O `id` retornado por `POST /chaves-pix` é usado como `idChavePix` em `POST /campanhas`.
- Não é possível excluir o **Recebedor** sem antes excluir suas Chaves Pix; e não é possível excluir uma Chave Pix sem antes excluir as Campanhas que a utilizam.
