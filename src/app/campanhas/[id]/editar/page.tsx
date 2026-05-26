"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { BsChevronLeft } from "react-icons/bs"
import PageLoading from "@/components/PageLoading"
import PageHeader from "@/components/PageHeader"
import Input from "@/components/Inputs"
import Textarea from "@/components/Textarea"
import Button from "@/components/Buttons"
import { useRequireAuth } from "@/hooks/useRequireAuth"
import { isCampanhaEstaticaHome } from "@/data/homeCampanhasEstaticas"
import { atualizarCampanha, buscarCampanha } from "@/services/campanha"
import type { Campanha } from "@/types/campanha"
import "../../../page.css"
import "../../nova/nova-campanha.css"
import "../campanha-detalhe.css"

function dataMinimaHoje(): string {
  const hoje = new Date()
  return hoje.toISOString().slice(0, 10)
}

/** Edição — PUT /campanhas/{id} (campos permitidos pelo back-end) */
export default function EditarCampanhaPage() {
  const router = useRouter()
  const params = useParams()
  const pronto = useRequireAuth()

  const [campanha, setCampanha] = useState<Campanha | null>(null)
  const [nome, setNome] = useState("")
  const [valorMeta, setValorMeta] = useState("")
  const [dataInicio, setDataInicio] = useState("")
  const [dataFim, setDataFim] = useState("")
  const [descricao, setDescricao] = useState("")
  const [statusAtivo, setStatusAtivo] = useState(true)
  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState("")

  const id = Number(params.id)

  useEffect(() => {
    if (!pronto || Number.isNaN(id)) return

    if (isCampanhaEstaticaHome(id)) {
      setErro("Campanha não encontrada.")
      setCarregando(false)
      return
    }

    buscarCampanha(id)
      .then((c) => {
        setCampanha(c)
        setNome(c.nome)
        setValorMeta(String(c.valorMeta))
        setDataInicio(c.dataInicio)
        setDataFim(c.dataFim)
        setDescricao(c.descricao ?? "")
        setStatusAtivo(c.status)
      })
      .catch(() => setErro("Campanha não encontrada."))
      .finally(() => setCarregando(false))
  }, [pronto, id])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!campanha) return

    setSalvando(true)
    setErro("")

    try {
      await atualizarCampanha(campanha.id, {
        nome: nome.trim().slice(0, 40),
        descricao: descricao.trim() || undefined,
        valorMeta: Number(valorMeta),
        dataInicio,
        dataFim,
        status: statusAtivo,
      })
      router.push(`/campanhas/${campanha.id}`)
    } catch (err) {
      setErro(
        err instanceof Error ? err.message : "Não foi possível salvar."
      )
    } finally {
      setSalvando(false)
    }
  }

  if (!pronto || carregando) {
    return <PageLoading />
  }

  if (!campanha) {
    return (
      <main className="module-page">
        <p className="nova-campanha-erro">{erro || "Campanha não encontrada."}</p>
      </main>
    )
  }

  return (
    <main className="form-page">
      <div className="form-page-inner">
        <button
          type="button"
          className="form-page-voltar nova-campanha-voltar"
          onClick={() => router.push(`/campanhas/${campanha.id}`)}
        >
          <BsChevronLeft /> Voltar
        </button>

        <PageHeader
          titulo="Editar campanha"
          descricao="Atualize os dados permitidos pelo back-end (nome, meta, datas, descrição, status)."
        />

        <div className="nova-campanha-card">
        <form className="nova-campanha-form" onSubmit={handleSubmit}>
          <Input
            label="Título"
            id="nome"
            type="text"
            value={nome}
            maxLength={40}
            onChange={(e) => setNome(e.target.value.slice(0, 40))}
            required
          />
          <Input
            label="Valor da meta (R$)"
            id="valorMeta"
            type="number"
            min={0.01}
            step={0.01}
            value={valorMeta}
            onChange={(e) => setValorMeta(e.target.value)}
            required
          />
          <div className="nova-campanha-datas">
            <Input
              label="Data de início"
              id="dataInicio"
              type="date"
              value={dataInicio}
              onChange={(e) => setDataInicio(e.target.value)}
              required
            />
            <Input
              label="Data de término"
              id="dataFim"
              type="date"
              value={dataFim}
              min={dataInicio || dataMinimaHoje()}
              onChange={(e) => setDataFim(e.target.value)}
              required
            />
          </div>
          <Textarea
            label="Descrição"
            id="descricao"
            value={descricao}
            maxLength={50}
            onChange={(e) => setDescricao(e.target.value)}
          />
          <label className="campanha-editar-status">
            <input
              type="checkbox"
              checked={statusAtivo}
              onChange={(e) => setStatusAtivo(e.target.checked)}
            />
            Campanha em andamento (desmarque para encerrar)
          </label>

          {erro && <p className="nova-campanha-erro">{erro}</p>}

          <div className="nova-campanha-acoes">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push(`/campanhas/${campanha.id}`)}
            >
              Cancelar
            </Button>
            <Button type="submit" variant="primary" disabled={salvando}>
              {salvando ? "Salvando..." : "Salvar"}
            </Button>
          </div>
        </form>
        </div>
      </div>
    </main>
  )
}
