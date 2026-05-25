import type { ChavePixApi, CriarChavePixRequest } from "@/types/api"
import type { ChavePix } from "@/types/chavePix"
import { mapChavePix } from "@/lib/mappers"
import { fetchApi } from "./api"

const USE_MOCK = process.env.NEXT_PUBLIC_MOCK_AUTH !== "false"

const CHAVES_MOCK: ChavePix[] = [
  { id: 1, idRecebedor: 1, tipoChavePix: "EMAIL", chaveValor: "teste@teste.com" },
  { id: 2, idRecebedor: 1, tipoChavePix: "CPF", chaveValor: "12345678901" },
]

export async function listarChavesDoRecebedor(
  idRecebedor: number
): Promise<ChavePix[]> {
  if (USE_MOCK) {
    return CHAVES_MOCK.map((chave) => ({ ...chave, idRecebedor }))
  }

  const lista = await fetchApi<ChavePixApi[]>(
    `/chaves-pix?idRecebedor=${idRecebedor}`
  )
  return lista.map(mapChavePix)
}

export async function cadastrarChavePix(
  dados: CriarChavePixRequest
): Promise<ChavePix> {
  if (USE_MOCK) {
    return {
      id: Date.now(),
      idRecebedor: dados.idRecebedor,
      tipoChavePix: dados.tipoChavePix,
      chaveValor: dados.chaveValor,
    }
  }

  const api = await fetchApi<ChavePixApi>("/chaves-pix", {
    method: "POST",
    body: JSON.stringify(dados),
  })
  return mapChavePix(api)
}
