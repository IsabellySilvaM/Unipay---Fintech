"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { BsChevronLeft } from "react-icons/bs"
import PageLoading from "@/components/PageLoading"
import CampanhaCard from "@/components/CampanhaCard"
import { useRequireAuth } from "@/hooks/useRequireAuth"
import { buscarCampanha } from "@/services/campanha"
import type { Campanha } from "@/types/campanha"
import "../../page.css"
import "./campanha-detalhe.css"

function formatarData(data: string): string {
  const [ano, mes, dia] = data.split("-")
  return `${dia}/${mes}/${ano}`
}

export default function CampanhaDetalhePage() {
  const router = useRouter()
  const params = useParams()
  const pronto = useRequireAuth()

  const [campanha, setCampanha] = useState<Campanha | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState("")

  const idCampanha = Number(params.id)

  useEffect(() => {
    if (!pronto || Number.isNaN(idCampanha)) return

    async function carregar() {
      setCarregando(true)
      setErro("")

      try {
        const dados = await buscarCampanha(idCampanha)
        setCampanha(dados)
      } catch {
        setErro("Não foi possível carregar a campanha.")
      } finally {
        setCarregando(false)
      }
    }

    carregar()
  }, [pronto, idCampanha])

  if (!pronto || carregando) {
    return <PageLoading />
  }

  if (erro || !campanha) {
    return (
      <main className="campanha-detalhe-page">
        <p className="campanha-detalhe-erro">{erro || "Campanha não encontrada."}</p>
        <button
          type="button"
          className="campanha-detalhe-voltar"
          onClick={() => router.push("/campanhas")}
        >
          <BsChevronLeft />
          Voltar para minhas campanhas
        </button>
      </main>
    )
  }

  return (
    <main className="campanha-detalhe-page">
      <button
        type="button"
        className="campanha-detalhe-voltar"
        onClick={() => router.push("/campanhas")}
      >
        <BsChevronLeft />
        Minhas campanhas
      </button>

      <CampanhaCard campanha={campanha} />

      {campanha.descricao && (
        <p className="campanha-detalhe-descricao">{campanha.descricao}</p>
      )}

      <p className="campanha-detalhe-datas">
        Início: {formatarData(campanha.dataInicio)} · Término:{" "}
        {formatarData(campanha.dataFim)}
      </p>
    </main>
  )
}
