import type { Campanha } from "@/types/campanha"

/** Campanhas fictícias da home (ids negativos — não existem na API nem em "Minhas campanhas") */
export type CampanhaEstaticaHome = Campanha

export function isCampanhaEstaticaHome(id: number): boolean {
  return id < 0
}

function campanhaEstatica(
  id: number,
  nome: string,
  valorArrecadado: number,
  valorMeta: number
): CampanhaEstaticaHome {
  return {
    id,
    idRecebedor: 0,
    idChavePix: 0,
    nome,
    valorArrecadado,
    valorMeta,
    dataInicio: "2025-01-01",
    dataFim: "2025-12-31",
    status: true,
  }
}

export type SecaoCampanhasHome = {
  titulo: string
  descricao?: string
  campanhas: CampanhaEstaticaHome[]
}

/** Seções exibidas na página inicial (dados fixos para demonstração) */
export const SECOES_CAMPANHAS_HOME: SecaoCampanhasHome[] = [
  {
    titulo: "Campanhas próxima da meta",
    campanhas: [
      campanhaEstatica(-1, "Ajude o cão Fiapinho", 1760.5, 2000),
      campanhaEstatica(-2, "Ajude a Bia comprar medicamentos", 4280.98, 5000),
      campanhaEstatica(-3, "Ajude o Lyon no seu tratamento", 8050, 10000),
    ],
  },
  {
    titulo: "Campanhas mais engajadas",
    descricao:
      "Conheça as campanhas que mais recebem apoio na comunidade UniPay.",
    campanhas: [
      campanhaEstatica(-4, "Ajuda para comprar um andador", 1890, 2000),
      campanhaEstatica(-5, "Ajude a Naida comprar um respirador", 4193, 7500),
      campanhaEstatica(-6, "Ajude o Lilou fazer uma cirurgia", 1100.9, 1500),
    ],
  },
  {
    titulo: "Campanhas mais recentes",
    campanhas: [
      campanhaEstatica(-7, "Ajude o José", 130.4, 5000),
      campanhaEstatica(-8, "Ajude o baby Gael", 701, 6300),
      campanhaEstatica(-9, "Ajude o Leo comprar medicamentos", 5050, 10000),
    ],
  },
]
