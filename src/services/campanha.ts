import type { CampanhaApi, CriarCampanhaRequest } from "@/types/api"
import type { Campanha } from "@/types/campanha"
import { mapCampanha } from "@/lib/mappers"
import { fetchApi } from "./api"
import { getUsuario } from "./auth"

const USE_MOCK = process.env.NEXT_PUBLIC_MOCK_AUTH !== "false"
const CAMPANHAS_KEY = "campanhas_usuario"

function chaveCampanhasUsuario(idUsuario: number): string {
  return `${CAMPANHAS_KEY}_${idUsuario}`
}

function listarCampanhasMock(idUsuario: number): Campanha[] {
  if (typeof window === "undefined") return []

  const salvo = localStorage.getItem(chaveCampanhasUsuario(idUsuario))
  if (!salvo) return []

  return JSON.parse(salvo) as Campanha[]
}

function salvarCampanhaMock(idUsuario: number, campanha: Campanha): void {
  const lista = listarCampanhasMock(idUsuario)

  try {
    localStorage.setItem(
      chaveCampanhasUsuario(idUsuario),
      JSON.stringify([campanha, ...lista])
    )
  } catch {
    const { capaUrl: _capa, ...semCapa } = campanha
    localStorage.setItem(
      chaveCampanhasUsuario(idUsuario),
      JSON.stringify([semCapa, ...lista])
    )
  }
}

export async function listarCampanhasDoUsuario(
  idUsuario: number
): Promise<Campanha[]> {
  if (USE_MOCK) {
    return listarCampanhasMock(idUsuario)
  }

  const lista = await fetchApi<CampanhaApi[]>(
    `/campanhas?idUsuario=${idUsuario}`
  )
  return lista.map(mapCampanha)
}

export async function buscarCampanha(id: number): Promise<Campanha> {
  if (USE_MOCK) {
    const usuario = getUsuario()
    if (!usuario) throw new Error("Usuário não autenticado.")

    const campanha = listarCampanhasMock(usuario.id).find(
      (item) => item.id === id
    )

    if (!campanha) throw new Error("Campanha não encontrada.")
    return campanha
  }

  const api = await fetchApi<CampanhaApi>(`/campanhas/${id}`)
  return mapCampanha(api)
}

export async function criarCampanha(
  dados: CriarCampanhaRequest
): Promise<Campanha> {
  if (USE_MOCK) {
    const usuario = getUsuario()
    const campanha: Campanha = {
      id: Date.now(),
      idRecebedor: dados.idRecebedor,
      idChavePix: dados.idChavePix,
      nome: dados.nome,
      descricao: dados.descricao,
      valorMeta: dados.valorMeta,
      dataInicio: dados.dataInicio,
      dataFim: dados.dataFim,
      capaUrl: dados.capaUrl,
      status: true,
      valorArrecadado: 0,
    }

    if (usuario) {
      salvarCampanhaMock(usuario.id, campanha)
    }

    return campanha
  }

  const payload = {
    ...dados,
    capaUrl: dados.capaUrl?.startsWith("http") ? dados.capaUrl : undefined,
  }

  const api = await fetchApi<CampanhaApi>("/campanhas", {
    method: "POST",
    body: JSON.stringify(payload),
  })
  return mapCampanha(api)
}

export async function atualizarCampanha(
  id: number,
  dados: {
    nome: string
    descricao?: string
    valorMeta: number
    dataInicio: string
    dataFim: string
    capaUrl?: string
    status: boolean
  }
): Promise<Campanha> {
  const api = await fetchApi<CampanhaApi>(`/campanhas/${id}`, {
    method: "PUT",
    body: JSON.stringify(dados),
  })
  return mapCampanha(api)
}

export async function excluirCampanha(id: number): Promise<void> {
  return fetchApi<void>(`/campanhas/${id}`, {
    method: "DELETE",
  })
}
