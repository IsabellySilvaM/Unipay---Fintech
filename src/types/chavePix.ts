export type TipoChavePix = "CPF" | "CNPJ" | "EMAIL" | "TELEFONE" | "ALEATORIA"

export type ChavePix = {
  id: number
  idRecebedor: number
  tipoChavePix: TipoChavePix
  chaveValor: string
}
