import type { Usuario } from "@/types/usuario"

const USER_KEY = "usuario"

type UsuarioLegado = {
  idUsuario?: number
  id?: number
  nome: string
  email: string
  cpf: string
  dataCadastro: string
  cadastroRecebedor?: boolean
}

function normalizarUsuario(dados: UsuarioLegado): Usuario | null {
  const id = dados.id ?? dados.idUsuario

  if (!id) return null

  return {
    id,
    nome: dados.nome,
    email: dados.email,
    cpf: dados.cpf,
    dataCadastro: dados.dataCadastro,
  }
}

export function getUsuario(): Usuario | null {
  if (typeof window === "undefined") return null

  const salvo = localStorage.getItem(USER_KEY)
  if (!salvo) return null

  try {
    const dados = JSON.parse(salvo) as UsuarioLegado
    const usuario = normalizarUsuario(dados)

    if (usuario && dados.idUsuario && !dados.id) {
      saveUsuario(usuario)
    }

    return usuario
  } catch {
    localStorage.removeItem(USER_KEY)
    return null
  }
}

export function saveUsuario(usuario: Usuario): void {
  localStorage.setItem(USER_KEY, JSON.stringify(usuario))
}

export function logout(): void {
  localStorage.removeItem(USER_KEY)
}

export function isLoggedIn(): boolean {
  return getUsuario() !== null
}
