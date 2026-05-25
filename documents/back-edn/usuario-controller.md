# UsuarioController

Controller responsável pelo CRUD de usuários e pelo endpoint de login. Cobre os requisitos funcionais **RF01 (Cadastro)** e **RF02 (Login)**.

- **Arquivo**: `src/main/java/br/com/unipay/unipay/controller/UsuarioController.java`
- **Service**: `UsuarioService`
- **Entidade**: `Usuario` (tabela `TB_USUARIO`)

## Resumo das rotas

| Verbo | Caminho | Descrição | Status sucesso |
|---|---|---|---|
| GET | `/usuarios` | Lista todos os usuários | `200 OK` |
| GET | `/usuarios/{id}` | Busca usuário por ID | `200 OK` |
| POST | `/usuarios` | Cadastra novo usuário | `201 Created` |
| PUT | `/usuarios/{id}` | Atualiza usuário | `200 OK` |
| DELETE | `/usuarios/{id}` | Exclui usuário | `204 No Content` |
| POST | `/login` | Autentica usuário | `200 OK` |

## Schema do recurso

```json
{
  "id": 1,
  "nome": "Maria Silva",
  "email": "maria@exemplo.com",
  "cpf": "12345678901",
  "senha": "minhasenha",
  "dataCadastro": "2026-05-25"
}
```

| Campo | Tipo | Observações |
|---|---|---|
| `id` | Long | Gerado pelo banco (sequence `SEQ_USUARIO`). |
| `nome` | String | Obrigatório. |
| `email` | String | Obrigatório, deve ser e-mail válido, único. |
| `cpf` | String | Obrigatório, exatamente 11 caracteres, único. Apenas números (sem máscara). |
| `senha` | String | Obrigatório. Armazenada em texto puro (projeto didático). |
| `dataCadastro` | LocalDate | Preenchida automaticamente pelo backend no cadastro (`@PrePersist`). Não editável. |

---

## `GET /usuarios`

Lista todos os usuários cadastrados.

### Request

Sem query params, sem body.

```
GET http://localhost:8080/usuarios
```

### Response 200

```json
[
  {
    "id": 1,
    "nome": "Maria Silva",
    "email": "maria@exemplo.com",
    "cpf": "12345678901",
    "senha": "minhasenha",
    "dataCadastro": "2026-05-25"
  },
  {
    "id": 2,
    "nome": "João Souza",
    "email": "joao@exemplo.com",
    "cpf": "98765432100",
    "senha": "outrasenha",
    "dataCadastro": "2026-05-24"
  }
]
```

> Quando não houver usuários, devolve `200 OK` com `[]`.

---

## `GET /usuarios/{id}`

Busca um usuário pelo ID.

### Request

| Path param | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `id` | Long | sim | ID do usuário. |

```
GET http://localhost:8080/usuarios/1
```

### Response 200

```json
{
  "id": 1,
  "nome": "Maria Silva",
  "email": "maria@exemplo.com",
  "cpf": "12345678901",
  "senha": "minhasenha",
  "dataCadastro": "2026-05-25"
}
```

### Erros

| Status | Quando | `message` |
|---|---|---|
| 404 | ID não existe | `"Usuário não encontrado com id: {id}"` |

---

## `POST /usuarios`

Cadastra um novo usuário (RF01).

### Request

Body (`CriarUsuarioRequest`):

```json
{
  "nome": "Maria Silva",
  "email": "maria@exemplo.com",
  "cpf": "12345678901",
  "senha": "minhasenha"
}
```

| Campo | Validação |
|---|---|
| `nome` | `@NotBlank` |
| `email` | `@NotBlank`, `@Email` |
| `cpf` | `@NotBlank`, `@Size(min = 11, max = 11)` (apenas 11 chars) |
| `senha` | `@NotBlank` |

> `dataCadastro` **não** é enviada pelo client — é preenchida automaticamente.

### Response 201

```json
{
  "id": 1,
  "nome": "Maria Silva",
  "email": "maria@exemplo.com",
  "cpf": "12345678901",
  "senha": "minhasenha",
  "dataCadastro": "2026-05-25"
}
```

### Regras de negócio

- O **e-mail** deve ser único. Se já existir → `409 Conflict` com `"Email já cadastrado."`.
- O **CPF** deve ser único. Se já existir → `409 Conflict` com `"CPF já cadastrado."`.

### Erros

| Status | Quando | `message` |
|---|---|---|
| 400 | Falha de validação Bean Validation | `"Validation failed for object='criarUsuarioRequest'..."` + array `errors[]` |
| 409 | E-mail já cadastrado | `"Email já cadastrado."` |
| 409 | CPF já cadastrado | `"CPF já cadastrado."` |

---

## `PUT /usuarios/{id}`

Atualiza nome, e-mail e senha de um usuário existente.

> **Atenção**: este `PUT` substitui os três campos editáveis. CPF e `dataCadastro` **não** são alterados por este endpoint.

### Request

Path param: `id` (Long).

Body (`AtualizarUsuarioRequest`):

```json
{
  "nome": "Maria Silva Souza",
  "email": "maria.s@exemplo.com",
  "senha": "novasenha"
}
```

| Campo | Validação |
|---|---|
| `nome` | `@NotBlank` |
| `email` | `@NotBlank`, `@Email` |
| `senha` | `@NotBlank` |

### Response 200

```json
{
  "id": 1,
  "nome": "Maria Silva Souza",
  "email": "maria.s@exemplo.com",
  "cpf": "12345678901",
  "senha": "novasenha",
  "dataCadastro": "2026-05-25"
}
```

### Regras de negócio

- Se o **novo e-mail** já estiver em uso por **outro** usuário → `409 Conflict` com `"Email já cadastrado."`.
- Manter o próprio e-mail no payload **não** gera conflito.
- O CPF é imutável por este endpoint.

### Erros

| Status | Quando | `message` |
|---|---|---|
| 400 | Falha de validação | `errors[]` |
| 404 | ID inexistente | `"Usuário não encontrado com id: {id}"` |
| 409 | E-mail em uso por outro usuário | `"Email já cadastrado."` |

---

## `DELETE /usuarios/{id}`

Exclui um usuário.

### Request

```
DELETE http://localhost:8080/usuarios/1
```

### Response 204

Sem corpo.

### Regras de negócio

- Se o usuário possuir **recebedores vinculados**, o backend recusa a exclusão → `409 Conflict` com `"Usuário possui recebedores vinculados. Remova-os antes."`.
- O frontend deve excluir cascateadamente em ordem inversa quando o usuário quiser realmente apagar a conta: campanhas → chaves Pix → recebedores → usuário.

### Erros

| Status | Quando | `message` |
|---|---|---|
| 404 | ID inexistente | `"Usuário não encontrado com id: {id}"` |
| 409 | Possui recebedores vinculados | `"Usuário possui recebedores vinculados. Remova-os antes."` |

---

## `POST /login`

Autentica um usuário por e-mail e senha (RF02).

### Request

Body (`LoginRequest`):

```json
{
  "email": "maria@exemplo.com",
  "senha": "minhasenha"
}
```

| Campo | Validação |
|---|---|
| `email` | `@NotBlank`, `@Email` |
| `senha` | `@NotBlank` |

### Response 200

Retorna o `Usuario` completo (inclusive a senha em texto puro — **não exibir no frontend**).

```json
{
  "id": 1,
  "nome": "Maria Silva",
  "email": "maria@exemplo.com",
  "cpf": "12345678901",
  "senha": "minhasenha",
  "dataCadastro": "2026-05-25"
}
```

### Regras de negócio

- Comparação de senha é por **igualdade de String** (sem BCrypt/hash).
- Tanto para "e-mail inexistente" quanto para "senha incorreta" o backend devolve **401 Unauthorized** com mensagem genérica (`"Credenciais inválidas."` / `"Credenciais Inválidas."`), o que é correto para não vazar quais e-mails existem.

### Erros

| Status | Quando | `message` |
|---|---|---|
| 400 | Falha de validação (campos vazios/email malformado) | `errors[]` |
| 401 | E-mail não encontrado | `"Credenciais Inválidas."` |
| 401 | Senha incorreta | `"Credenciais inválidas."` |

---

## Fluxos típicos para o frontend

### Tela de cadastro (RF01)

1. Form com `nome`, `email`, `cpf`, `senha` (+ confirmação de senha, validada só no front).
2. `POST /usuarios` → ao receber `201`, redirecionar para login ou login automático.
3. Tratar `409` mostrando feedback no campo correspondente (e-mail ou CPF).

### Tela de login (RF02)

1. Form com `email` e `senha`.
2. `POST /login` → guardar o `Usuario` retornado (sem a senha) em `localStorage`/contexto global.
3. Em `401`, mostrar erro genérico ("E-mail ou senha inválidos.").

### Perfil do usuário (RF07)

1. `GET /usuarios/{id}` para preencher tela de perfil.
2. `PUT /usuarios/{id}` para salvar alterações.
3. `DELETE /usuarios/{id}` para excluir a conta, exibindo o aviso quando vier `409` ("Existem recebedores vinculados").

## Dependências entre rotas

- Excluir um usuário exige excluir antes: **Campanhas** → **Chaves Pix** → **Recebedores**.
- O **`id` retornado pelo `POST /usuarios` ou `POST /login`** é usado como `idUsuario` em outras rotas (criação de recebedor, listagem filtrada de campanhas etc.).
