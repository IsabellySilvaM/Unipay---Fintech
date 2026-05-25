"use client"

// Página inicial (/) — só aparece se o usuário estiver logado

import PageLoading from "@/components/PageLoading"
import { useRequireAuth } from "@/hooks/useRequireAuth"
import "./page.css"

export default function HomePage() {
  const pronto = useRequireAuth()

  // Enquanto verifica se está logado, mostra "Carregando..."
  if (!pronto) {
    return <PageLoading />
  }

  return (
    <main className="page-content">
      <h1>Início</h1>
      <p>Explore as campanhas disponíveis para apoiar.</p>
    </main>
  )
}
