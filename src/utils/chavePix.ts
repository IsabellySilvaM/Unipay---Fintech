import type { TipoChavePix } from "@/types/chavePix"

export function labelTipoChavePix(tipo: TipoChavePix): string {
  const mapa: Record<TipoChavePix, string> = {
    CPF: "CPF",
    CNPJ: "CNPJ",
    EMAIL: "E-mail",
    TELEFONE: "Telefone",
    ALEATORIA: "Chave aleatória",
  }
  return mapa[tipo]
}
