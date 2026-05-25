import type {
  CadastroUsuario,
  LoginRequest,
  Usuario,
} from "@/types/usuario"
import type { UsuarioApi } from "@/types/api"
import { mapUsuario } from "@/lib/mappers"
import { fetchApi } from "./api"

const USE_MOCK = process.env.NEXT_PUBLIC_MOCK_AUTH !== "false"

function loginMock(email: string, senha: string): Usuario {
  if (email === "teste@teste.com" && senha === "123456") {
    return {
      id: 1,
      nome: "Usuário Teste",
      email: "teste@teste.com",
      cpf: "12345678901",
      dataCadastro: new Date().toISOString().split("T")[0],
    }
  }

  throw new Error("Credenciais inválidas.")
}

export async function login(email: string, senha: string): Promise<Usuario> {
  if (USE_MOCK) {
    return loginMock(email, senha)
  }

  const body: LoginRequest = { email, senha }
  const api = await fetchApi<UsuarioApi>("/login", {
    method: "POST",
    body: JSON.stringify(body),
  })
  return mapUsuario(api)
}

export async function cadastrarUsuario(
  dados: CadastroUsuario
): Promise<Usuario> {
  if (USE_MOCK) {
    return {
      id: Date.now(),
      nome: dados.nome,
      email: dados.email,
      cpf: dados.cpf,
      dataCadastro: new Date().toISOString().split("T")[0],
    }
  }

  const api = await fetchApi<UsuarioApi>("/usuarios", {
    method: "POST",
    body: JSON.stringify(dados),
  })
  return mapUsuario(api)
}

export async function buscarUsuario(id: number): Promise<Usuario> {
  if (USE_MOCK) {
    const { getUsuario } = await import("./auth")
    const usuario = getUsuario()
    if (usuario && usuario.id === id) return usuario
    throw new Error("Usuário não encontrado.")
  }

  const api = await fetchApi<UsuarioApi>(`/usuarios/${id}`)
  return mapUsuario(api)
}
