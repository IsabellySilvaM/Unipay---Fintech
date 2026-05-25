export function formatarMoeda(valor: number): string {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  })
}

export function calcularProgressoCampanha(
  valorArrecadado: number,
  valorMeta: number
): number {
  if (valorMeta <= 0) return 0
  return Math.min(100, (valorArrecadado / valorMeta) * 100)
}
