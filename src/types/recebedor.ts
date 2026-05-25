export type TipoRecebedor = "PF" | "PJ"

export type Recebedor = {
  id: number
  idUsuario: number
  tipoRecebedor: TipoRecebedor
  nomeFantasia?: string | null
  razaoSocial?: string | null
  cnpj?: string | null
}
