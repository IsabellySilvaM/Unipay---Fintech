"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { BsChevronLeft } from "react-icons/bs"
import PageLoading from "@/components/PageLoading"
import Button from "@/components/Buttons"
import { useRequireAuth } from "@/hooks/useRequireAuth"
import { buscarCampanha, excluirCampanha } from "@/services/campanha"
import { buscarChavePix } from "@/services/chavePix"
import { buscarRecebedor } from "@/services/recebedor"
import type { Campanha } from "@/types/campanha"
import type { ChavePix } from "@/types/chavePix"
import type { Recebedor } from "@/types/recebedor"
import {
  labelStatusCampanhaUi,
  obterStatusCampanhaUi,
} from "@/utils/campanhaStatus"
import { labelTipoChavePix } from "@/utils/chavePix"
import { labelTipoRecebedor } from "@/utils/recebedor"
import { isCampanhaEstaticaHome } from "@/data/homeCampanhasEstaticas"
import { calcularProgressoCampanha, formatarMoeda } from "@/utils/moeda"
import "../../page.css"
import "./campanha-detalhe.css"

function formatarData(data: string): string {
  const [ano, mes, dia] = data.split("-")
  return `${dia}/${mes}/${ano}`
}

/** Visualização completa da campanha — GET /campanhas/{id} */
export default function CampanhaDetalhePage() {
  const router = useRouter()
  const params = useParams()
  const pronto = useRequireAuth()

  const [campanha, setCampanha] = useState<Campanha | null>(null)
  const [recebedor, setRecebedor] = useState<Recebedor | null>(null)
  const [chave, setChave] = useState<ChavePix | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState("")
  const [excluindo, setExcluindo] = useState(false)

  const id = Number(params.id)

  useEffect(() => {
    if (!pronto || Number.isNaN(id)) return

    if (isCampanhaEstaticaHome(id)) {
      setErro("Campanha não encontrada.")
      setCarregando(false)
      return
    }

    buscarCampanha(id)
      .then(async (c) => {
        setCampanha(c)
        const [rec, ch] = await Promise.all([
          buscarRecebedor(c.idRecebedor),
          buscarChavePix(c.idChavePix),
        ])
        setRecebedor(rec)
        setChave(ch)
      })
      .catch(() => setErro("Campanha não encontrada."))
      .finally(() => setCarregando(false))
  }, [pronto, id])

  async function handleExcluir() {
    if (!campanha) return
    if (!confirm("Deseja excluir esta campanha?")) return

    setExcluindo(true)
    try {
      await excluirCampanha(campanha.id)
      router.push("/campanhas")
    } catch {
      setErro("Não foi possível excluir a campanha.")
    } finally {
      setExcluindo(false)
    }
  }

  if (!pronto || carregando) {
    return <PageLoading />
  }

  if (erro || !campanha) {
    return (
      <main className="form-page">
        <div className="form-page-inner">
          <p className="nova-campanha-erro">{erro || "Campanha não encontrada."}</p>
          <button
            type="button"
            className="form-page-voltar nova-campanha-voltar"
            onClick={() => router.push("/campanhas")}
          >
            <BsChevronLeft /> Voltar
          </button>
        </div>
      </main>
    )
  }

  const statusUi = obterStatusCampanhaUi(campanha)
  const progresso = Math.round(
    calcularProgressoCampanha(campanha.valorArrecadado, campanha.valorMeta)
  )

  return (
    <main className="form-page campanha-detalhe-page">
      <div className="form-page-inner">
        <div className="campanha-detalhe-card form-page-card">
          <div className="form-card-header campanha-detalhe-header">
            <button
              type="button"
              className="nova-campanha-voltar"
              aria-label="Voltar para minhas campanhas"
              onClick={() => router.push("/campanhas")}
            >
              <BsChevronLeft />
            </button>
            <h1>{campanha.nome}</h1>
            <span className={`campanha-detalhe-status campanha-detalhe-status--${statusUi}`}>
              {labelStatusCampanhaUi(statusUi)}
            </span>
          </div>

        <div className="campanha-detalhe-progresso">
          <div className="campanha-detalhe-progresso-barra">
            <span style={{ width: `${progresso}%` }} />
          </div>
          <span>{progresso}%</span>
        </div>

        <p className="campanha-detalhe-valores">
          <strong>{formatarMoeda(campanha.valorArrecadado)}</strong> arrecadados de{" "}
          {formatarMoeda(campanha.valorMeta)}
        </p>

        <dl className="campanha-detalhe-lista">
          <div>
            <dt>Data de início</dt>
            <dd>{formatarData(campanha.dataInicio)}</dd>
          </div>
          <div>
            <dt>Data de término</dt>
            <dd>{formatarData(campanha.dataFim)}</dd>
          </div>
          {campanha.descricao && (
            <div>
              <dt>Descrição</dt>
              <dd>{campanha.descricao}</dd>
            </div>
          )}
          {recebedor && (
            <div>
              <dt>Tipo de pessoa</dt>
              <dd>{labelTipoRecebedor(recebedor.tipoRecebedor)}</dd>
            </div>
          )}
          {chave && (
            <div>
              <dt>Chave Pix vinculada</dt>
              <dd>
                {labelTipoChavePix(chave.tipoChavePix)} — {chave.chaveValor}
              </dd>
            </div>
          )}
        </dl>

        <div className="campanha-detalhe-acoes">
          <Button
            type="button"
            variant="primary"
            onClick={() => router.push(`/campanhas/${campanha.id}/editar`)}
          >
            Editar
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleExcluir}
            disabled={excluindo}
          >
            {excluindo ? "Excluindo..." : "Excluir"}
          </Button>
        </div>
        </div>
      </div>
    </main>
  )
}
