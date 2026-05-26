import type { Campanha } from "@/types/campanha"

/**
 * Filtra campanhas pelo termo digitado (nome e descrição).
 *
 * Hoje a busca roda no front, depois que a lista já foi carregada.
 * Isso evita chamadas extras à API enquanto o back não expõe o filtro.
 *
 * Quando o backend estiver pronto, troque por um parâmetro na URL, por exemplo:
 *   GET /campanhas?idUsuario=1&busca=maria
 * O controller pode fazer LIKE em `nome` e `descricao` e retornar só os registros
 * correspondentes — aí esta função deixa de ser usada na página de listagem.
 */
export function filtrarCampanhasPorTermo(
  campanhas: Campanha[],
  termo: string
): Campanha[] {
  const busca = termo.trim().toLowerCase()

  if (!busca) {
    return campanhas
  }

  return campanhas.filter((campanha) => {
    const nome = campanha.nome.toLowerCase()
    const descricao = (campanha.descricao ?? "").toLowerCase()

    return nome.includes(busca) || descricao.includes(busca)
  })
}
