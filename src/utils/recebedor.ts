import type { Recebedor, TipoRecebedor } from "@/types/recebedor"

/** Rótulo amigável do tipo de recebedor */
export function labelTipoRecebedor(tipo: TipoRecebedor): string {
  return tipo === "PF" ? "Pessoa Física" : "Pessoa Jurídica"
}

/** Verifica se o usuário já possui cadastro PF (regra: apenas 1 PF) */
export function usuarioJaTemPf(recebedores: Recebedor[]): boolean {
  return recebedores.some((r) => r.tipoRecebedor === "PF")
}

/** Título exibido no card do recebedor */
export function tituloRecebedor(recebedor: Recebedor): string {
  if (recebedor.tipoRecebedor === "PJ" && recebedor.nomeFantasia) {
    return recebedor.nomeFantasia
  }
  return labelTipoRecebedor(recebedor.tipoRecebedor)
}

/** Recebedores compatíveis com o tipo de pessoa selecionado */
export function filtrarRecebedoresPorTipo(
  recebedores: Recebedor[],
  tipo: TipoRecebedor | ""
): Recebedor[] {
  if (!tipo) return []
  return recebedores.filter((r) => r.tipoRecebedor === tipo)
}

/**
 * Texto exibido no select "Recebedor":
 * PF → nome do usuário; PJ → nome fantasia (ou razão social).
 */
export function labelOpcaoRecebedor(
  recebedor: Recebedor,
  nomeUsuario: string
): string {
  if (recebedor.tipoRecebedor === "PF") {
    return nomeUsuario.trim() || labelTipoRecebedor("PF")
  }
  return (
    recebedor.nomeFantasia?.trim() ||
    recebedor.razaoSocial?.trim() ||
    labelTipoRecebedor("PJ")
  )
}
