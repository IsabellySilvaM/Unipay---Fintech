// Usuário guardado na sessão (sem senha)

export type Usuario = {
  id: number
  nome: string
  email: string
  cpf: string
  dataCadastro: string
}

export type CadastroUsuario = {
  nome: string
  email: string
  cpf: string
  senha: string
}

export type LoginRequest = {
  email: string
  senha: string
}
