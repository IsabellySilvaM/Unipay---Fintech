import type { Campanha } from "@/types/campanha"
import { calcularProgressoCampanha } from "@/utils/moeda"

/**
 * Status exibido na UI.
 * O back-end expõe apenas `status: boolean` (em andamento / encerrada).
 * "Concluída" é derivada no front quando a meta foi atingida e a campanha segue ativa.
 */
export type StatusCampanhaUi = "em_andamento" | "encerrada" | "concluida"

export function obterStatusCampanhaUi(campanha: Campanha): StatusCampanhaUi {
  const progresso = calcularProgressoCampanha(
    campanha.valorArrecadado,
    campanha.valorMeta
  )

  if (!campanha.status) {
    return "encerrada"
  }

  if (progresso >= 100) {
    return "concluida"
  }

  return "em_andamento"
}

export function labelStatusCampanhaUi(status: StatusCampanhaUi): string {
  switch (status) {
    case "em_andamento":
      return "Em andamento"
    case "encerrada":
      return "Encerrada"
    case "concluida":
      return "Concluída"
  }
}
