export type Campanha = {
  id: number
  idRecebedor: number
  idChavePix: number
  nome: string
  descricao?: string
  valorMeta: number
  valorArrecadado: number
  dataInicio: string
  dataFim: string
  capaUrl?: string
  /** true = em andamento | false = encerrada */
  status: boolean
}

export function labelStatusCampanha(status: boolean): string {
  return status ? "Em andamento" : "Encerrada"
}
