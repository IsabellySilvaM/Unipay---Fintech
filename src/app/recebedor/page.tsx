"use client"

// Página "Seja recebedor" — exige login

import PageLoading from "@/components/PageLoading"
import { useRequireAuth } from "@/hooks/useRequireAuth"
import "../page.css"

export default function RecebedorPage() {
  const pronto = useRequireAuth()

  if (!pronto) {
    return <PageLoading />
  }

  return (
    <main className="page-content">
      <h1>Seja recebedor</h1>
      <p>Cadastre-se como pessoa física ou jurídica para receber doações.</p>
    </main>
  )
}
