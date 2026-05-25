export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080"

type ErroApi = {
  message?: string
  mensagem?: string
}

export async function fetchApi<T>(
  caminho: string,
  opcoes?: RequestInit
): Promise<T> {
  const response = await fetch(`${API_URL}${caminho}`, {
    headers: {
      "Content-Type": "application/json",
      ...opcoes?.headers,
    },
    ...opcoes,
  })

  if (response.status === 204) {
    return undefined as T
  }

  const dados = await response.json().catch(() => null)

  if (!response.ok) {
    const erro = dados as ErroApi | null
    const mensagem =
      erro?.message ?? erro?.mensagem ?? "Erro ao comunicar com a API"
    throw new Error(mensagem)
  }

  return dados as T
}
