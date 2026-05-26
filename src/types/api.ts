// Tipos conforme JSON retornado pelos Controllers (documents/back-edn/)

export type UsuarioApi = {
  id: number
  nome: string
  email: string
  cpf: string
  senha: string
  dataCadastro: string
}

export type RecebedorApi = {
  id: number
  usuario: UsuarioApi
  tipoRecebedor: "PF" | "PJ"
  nomeFantasia: string | null
  razaoSocial: string | null
  cnpj: string | null
}

export type ChavePixApi = {
  id: number
  tipoChavePix: "CPF" | "CNPJ" | "EMAIL" | "TELEFONE" | "ALEATORIA"
  recebedor: RecebedorApi
  chaveValor: string
}

export type CampanhaApi = {
  id: number
  chavePix: ChavePixApi
  recebedor: RecebedorApi
  nome: string
  descricao?: string | null
  valorMeta: number
  valorArrecadado: number
  dataInicio: string
  dataFim: string
  capaUrl?: string | null
  status: boolean
}

export type CriarCampanhaRequest = {
  idRecebedor: number
  idChavePix: number
  nome: string
  descricao?: string
  valorMeta: number
  dataInicio: string
  dataFim: string
  capaUrl?: string
}

export type CriarRecebedorRequest = {
  idUsuario: number
  tipoRecebedor: "PF" | "PJ"
  nomeFantasia?: string
  razaoSocial?: string
  cnpj?: string
}

/** Body do PUT /recebedores/{id} — não altera idUsuario */
export type AtualizarRecebedorRequest = {
  tipoRecebedor: "PF" | "PJ"
  nomeFantasia?: string
  razaoSocial?: string
  cnpj?: string
}

export type AtualizarChavePixRequest = {
  tipoChavePix: ChavePixApi["tipoChavePix"]
  chaveValor: string
}

export type CriarChavePixRequest = {
  idRecebedor: number
  tipoChavePix: ChavePixApi["tipoChavePix"]
  chaveValor: string
}
