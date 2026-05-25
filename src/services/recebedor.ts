import type { CriarRecebedorRequest, RecebedorApi } from "@/types/api"
import type { Recebedor } from "@/types/recebedor"
import { mapRecebedor } from "@/lib/mappers"
import { fetchApi } from "./api"
import { getUsuario } from "./auth"

const USE_MOCK = process.env.NEXT_PUBLIC_MOCK_AUTH !== "false"

const RECEBEDOR_MOCK: Recebedor = {
  id: 1,
  idUsuario: 1,
  tipoRecebedor: "PF",
  nomeFantasia: null,
  razaoSocial: null,
  cnpj: null,
}

export async function listarRecebedoresDoUsuario(
  idUsuario: number
): Promise<Recebedor[]> {
  if (USE_MOCK) {
    return [{ ...RECEBEDOR_MOCK, idUsuario }]
  }

  const lista = await fetchApi<RecebedorApi[]>(
    `/recebedores?idUsuario=${idUsuario}`
  )
  return lista.map(mapRecebedor)
}

export async function buscarRecebedor(id: number): Promise<Recebedor> {
  if (USE_MOCK) {
    return { ...RECEBEDOR_MOCK, id }
  }

  const api = await fetchApi<RecebedorApi>(`/recebedores/${id}`)
  return mapRecebedor(api)
}

export async function cadastrarRecebedor(
  dados: CriarRecebedorRequest
): Promise<Recebedor> {
  if (USE_MOCK) {
    return {
      id: Date.now(),
      idUsuario: dados.idUsuario,
      tipoRecebedor: dados.tipoRecebedor,
      nomeFantasia: dados.nomeFantasia ?? null,
      razaoSocial: dados.razaoSocial ?? null,
      cnpj: dados.cnpj ?? null,
    }
  }

  const api = await fetchApi<RecebedorApi>("/recebedores", {
    method: "POST",
    body: JSON.stringify(dados),
  })
  return mapRecebedor(api)
}
