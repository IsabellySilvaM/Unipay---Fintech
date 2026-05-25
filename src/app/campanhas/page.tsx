"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import PageLoading from "@/components/PageLoading"
import CampanhaCard from "@/components/CampanhaCard"
import Button from "@/components/Buttons"
import { useRequireAuth } from "@/hooks/useRequireAuth"
import { getUsuario } from "@/services/auth"
import { listarCampanhasDoUsuario } from "@/services/campanha"
import type { Campanha } from "@/types/campanha"
import "../page.css"
import "./campanhas.css"

export default function CampanhasPage() {
  const router = useRouter()
  const pronto = useRequireAuth()

  const [campanhas, setCampanhas] = useState<Campanha[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState("")

  useEffect(() => {
    if (!pronto) return

    async function carregar() {
      const usuario = getUsuario()
      if (!usuario) return

      setCarregando(true)
      setErro("")

      try {
        const lista = await listarCampanhasDoUsuario(usuario.id)
        setCampanhas(lista)
      } catch {
        setErro("Não foi possível carregar suas campanhas. Tente novamente.")
      } finally {
        setCarregando(false)
      }
    }

    carregar()
  }, [pronto])

  if (!pronto || carregando) {
    return <PageLoading />
  }

  return (
    <main className="campanhas-page">
      <h1>Minhas campanhas</h1>
      <p className="campanhas-page-descricao">
        Gerencie as campanhas que você criou.
      </p>

      <div className="campanhas-acoes-topo">
        <Button
          type="button"
          variant="primary"
          onClick={() => router.push("/campanhas/nova")}
        >
          Criar campanha
        </Button>
      </div>

      {erro && <p className="campanhas-erro">{erro}</p>}

      {!erro && campanhas.length === 0 && (
        <div className="campanhas-vazio">
          <p>Você ainda não criou nenhuma campanha.</p>
          <Link href="/campanhas/nova">Criar minha primeira campanha</Link>
        </div>
      )}

      {!erro && campanhas.length > 0 && (
        <div className="campanhas-grid">
          {campanhas.map((campanha) => (
            <CampanhaCard
              key={campanha.id}
              campanha={campanha}
              href={`/campanhas/${campanha.id}`}
            />
          ))}
        </div>
      )}
    </main>
  )
}
