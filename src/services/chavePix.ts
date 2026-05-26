import type {
  AtualizarChavePixRequest,
  ChavePixApi,
  CriarChavePixRequest,
} from "@/types/api"
import type { ChavePix } from "@/types/chavePix"
import { mapChavePix } from "@/lib/mappers"
import { fetchApi } from "./api"
import { listarRecebedoresDoUsuario } from "./recebedor"

const USE_MOCK = process.env.NEXT_PUBLIC_MOCK_AUTH !== "false"
const CHAVES_KEY = "chaves_pix_recebedor"

function chaveChavesRecebedor(idRecebedor: number): string {
  return `${CHAVES_KEY}_${idRecebedor}`
}

function listarChavesMock(idRecebedor: number): ChavePix[] {
  if (typeof window === "undefined") return []
  const salvo = localStorage.getItem(chaveChavesRecebedor(idRecebedor))
  if (!salvo) return []
  return JSON.parse(salvo) as ChavePix[]
}

function salvarChavesMock(idRecebedor: number, lista: ChavePix[]): void {
  localStorage.setItem(chaveChavesRecebedor(idRecebedor), JSON.stringify(lista))
}

export async function listarChavesDoRecebedor(
  idRecebedor: number
): Promise<ChavePix[]> {
  if (USE_MOCK) {
    return listarChavesMock(idRecebedor)
  }

  const lista = await fetchApi<ChavePixApi[]>(
    `/chaves-pix?idRecebedor=${idRecebedor}`
  )
  return lista.map(mapChavePix)
}

/** Lista todas as chaves dos recebedores de um usuário (útil na tela Chave Pix) */
export async function listarChavesDoUsuario(idUsuario: number): Promise<ChavePix[]> {
  const recebedores = await listarRecebedoresDoUsuario(idUsuario)
  const listas = await Promise.all(
    recebedores.map((r) => listarChavesDoRecebedor(r.id))
  )
  return listas.flat()
}

export async function buscarChavePix(id: number): Promise<ChavePix> {
  if (USE_MOCK) {
    const todas = Object.keys(localStorage)
      .filter((k) => k.startsWith(CHAVES_KEY))
      .flatMap((k) => JSON.parse(localStorage.getItem(k) || "[]") as ChavePix[])
    const encontrada = todas.find((c) => c.id === id)
    if (!encontrada) throw new Error("Chave Pix não encontrada.")
    return encontrada
  }

  const api = await fetchApi<ChavePixApi>(`/chaves-pix/${id}`)
  return mapChavePix(api)
}

export async function cadastrarChavePix(
  dados: CriarChavePixRequest
): Promise<ChavePix> {
  if (USE_MOCK) {
    const lista = listarChavesMock(dados.idRecebedor)
    const nova: ChavePix = {
      id: Date.now(),
      idRecebedor: dados.idRecebedor,
      tipoChavePix: dados.tipoChavePix,
      chaveValor: dados.chaveValor,
    }
    salvarChavesMock(dados.idRecebedor, [nova, ...lista])
    return nova
  }

  const api = await fetchApi<ChavePixApi>("/chaves-pix", {
    method: "POST",
    body: JSON.stringify(dados),
  })
  return mapChavePix(api)
}

export async function atualizarChavePix(
  id: number,
  dados: AtualizarChavePixRequest,
  idRecebedor: number
): Promise<ChavePix> {
  if (USE_MOCK) {
    const lista = listarChavesMock(idRecebedor)
    const idx = lista.findIndex((c) => c.id === id)
    if (idx === -1) throw new Error("Chave Pix não encontrada.")
    const atualizada: ChavePix = { ...lista[idx], ...dados }
    lista[idx] = atualizada
    salvarChavesMock(idRecebedor, lista)
    return atualizada
  }

  const api = await fetchApi<ChavePixApi>(`/chaves-pix/${id}`, {
    method: "PUT",
    body: JSON.stringify(dados),
  })
  return mapChavePix(api)
}

export async function excluirChavePix(
  id: number,
  idRecebedor: number
): Promise<void> {
  if (USE_MOCK) {
    const lista = listarChavesMock(idRecebedor).filter((c) => c.id !== id)
    salvarChavesMock(idRecebedor, lista)
    return
  }

  await fetchApi<void>(`/chaves-pix/${id}`, { method: "DELETE" })
}
