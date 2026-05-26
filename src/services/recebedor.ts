import type {
  AtualizarRecebedorRequest,
  CriarRecebedorRequest,
  RecebedorApi,
} from "@/types/api"
import type { Recebedor } from "@/types/recebedor"
import { mapRecebedor } from "@/lib/mappers"
import { fetchApi } from "./api"

const USE_MOCK = process.env.NEXT_PUBLIC_MOCK_AUTH !== "false"
const RECEBEDORES_KEY = "recebedores_usuario"

function chaveRecebedoresUsuario(idUsuario: number): string {
  return `${RECEBEDORES_KEY}_${idUsuario}`
}

function listarRecebedoresMock(idUsuario: number): Recebedor[] {
  if (typeof window === "undefined") return []
  const salvo = localStorage.getItem(chaveRecebedoresUsuario(idUsuario))
  if (!salvo) return []
  return JSON.parse(salvo) as Recebedor[]
}

function salvarRecebedoresMock(idUsuario: number, lista: Recebedor[]): void {
  localStorage.setItem(chaveRecebedoresUsuario(idUsuario), JSON.stringify(lista))
}

export async function listarRecebedoresDoUsuario(
  idUsuario: number
): Promise<Recebedor[]> {
  if (USE_MOCK) {
    return listarRecebedoresMock(idUsuario)
  }

  const lista = await fetchApi<RecebedorApi[]>(
    `/recebedores?idUsuario=${idUsuario}`
  )
  return lista.map(mapRecebedor)
}

export async function buscarRecebedor(id: number): Promise<Recebedor> {
  if (USE_MOCK) {
    const todas = Object.keys(localStorage)
      .filter((k) => k.startsWith(RECEBEDORES_KEY))
      .flatMap((k) => JSON.parse(localStorage.getItem(k) || "[]") as Recebedor[])
    const encontrado = todas.find((r) => r.id === id)
    if (!encontrado) throw new Error("Recebedor não encontrado.")
    return encontrado
  }

  const api = await fetchApi<RecebedorApi>(`/recebedores/${id}`)
  return mapRecebedor(api)
}

export async function cadastrarRecebedor(
  dados: CriarRecebedorRequest
): Promise<Recebedor> {
  if (USE_MOCK) {
    const lista = listarRecebedoresMock(dados.idUsuario)

    if (dados.tipoRecebedor === "PF" && lista.some((r) => r.tipoRecebedor === "PF")) {
      throw new Error("Já existe um recebedor do tipo PF para este usuário.")
    }

    const novo: Recebedor = {
      id: Date.now(),
      idUsuario: dados.idUsuario,
      tipoRecebedor: dados.tipoRecebedor,
      nomeFantasia: dados.nomeFantasia ?? null,
      razaoSocial: dados.razaoSocial ?? null,
      cnpj: dados.cnpj ?? null,
    }
    salvarRecebedoresMock(dados.idUsuario, [novo, ...lista])
    return novo
  }

  const api = await fetchApi<RecebedorApi>("/recebedores", {
    method: "POST",
    body: JSON.stringify(dados),
  })
  return mapRecebedor(api)
}

export async function atualizarRecebedor(
  id: number,
  dados: AtualizarRecebedorRequest,
  idUsuario: number
): Promise<Recebedor> {
  if (USE_MOCK) {
    const lista = listarRecebedoresMock(idUsuario)
    const idx = lista.findIndex((r) => r.id === id)
    if (idx === -1) throw new Error("Recebedor não encontrado.")

    if (
      dados.tipoRecebedor === "PF" &&
      lista.some((r) => r.tipoRecebedor === "PF" && r.id !== id)
    ) {
      throw new Error(
        "Não é possível alterar para Pessoa Física: já existe um cadastro PF."
      )
    }

    const atualizado: Recebedor = {
      ...lista[idx],
      tipoRecebedor: dados.tipoRecebedor,
      nomeFantasia: dados.nomeFantasia ?? null,
      razaoSocial: dados.razaoSocial ?? null,
      cnpj: dados.cnpj ?? null,
    }
    lista[idx] = atualizado
    salvarRecebedoresMock(idUsuario, lista)
    return atualizado
  }

  const api = await fetchApi<RecebedorApi>(`/recebedores/${id}`, {
    method: "PUT",
    body: JSON.stringify(dados),
  })
  return mapRecebedor(api)
}

export async function excluirRecebedor(id: number, idUsuario: number): Promise<void> {
  if (USE_MOCK) {
    const lista = listarRecebedoresMock(idUsuario).filter((r) => r.id !== id)
    salvarRecebedoresMock(idUsuario, lista)
    return
  }

  await fetchApi<void>(`/recebedores/${id}`, { method: "DELETE" })
}
