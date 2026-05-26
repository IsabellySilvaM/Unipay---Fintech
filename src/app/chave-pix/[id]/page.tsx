"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { BsChevronLeft } from "react-icons/bs"
import PageLoading from "@/components/PageLoading"
import Button from "@/components/Buttons"
import { useRequireAuth } from "@/hooks/useRequireAuth"
import { getUsuario } from "@/services/auth"
import { buscarChavePix, excluirChavePix } from "@/services/chavePix"
import { buscarRecebedor } from "@/services/recebedor"
import type { ChavePix } from "@/types/chavePix"
import type { Recebedor } from "@/types/recebedor"
import { labelTipoChavePix } from "@/utils/chavePix"
import { labelTipoRecebedor } from "@/utils/recebedor"
import "../../page.css"
import "../chave-pix.css"

export default function ChavePixDetalhePage() {
  const router = useRouter()
  const params = useParams()
  const pronto = useRequireAuth()
  const [chave, setChave] = useState<ChavePix | null>(null)
  const [recebedor, setRecebedor] = useState<Recebedor | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState("")
  const [excluindo, setExcluindo] = useState(false)

  const id = Number(params.id)

  useEffect(() => {
    if (!pronto || Number.isNaN(id)) return

    buscarChavePix(id)
      .then(async (c) => {
        setChave(c)
        const rec = await buscarRecebedor(c.idRecebedor)
        setRecebedor(rec)
      })
      .catch(() => setErro("Chave não encontrada."))
      .finally(() => setCarregando(false))
  }, [pronto, id])

  async function handleExcluir() {
    if (!chave) return
    if (!confirm("Deseja excluir esta chave Pix?")) return

    setExcluindo(true)
    try {
      await excluirChavePix(chave.id, chave.idRecebedor)
      router.push("/chave-pix")
    } catch {
      setErro("Não foi possível excluir a chave.")
    } finally {
      setExcluindo(false)
    }
  }

  if (!pronto || carregando) {
    return <PageLoading />
  }

  if (erro || !chave) {
    return (
      <main className="form-page">
        <div className="form-page-inner">
          <p className="nova-campanha-erro">{erro || "Chave não encontrada."}</p>
          <button
            type="button"
            className="form-page-voltar nova-campanha-voltar"
            onClick={() => router.push("/chave-pix")}
          >
            <BsChevronLeft /> Voltar
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="form-page">
      <div className="form-page-inner">
        <div className="chave-pix-detalhe-card form-page-card">
          <div className="form-card-header">
            <button
              type="button"
              className="nova-campanha-voltar"
              aria-label="Voltar para chaves Pix"
              onClick={() => router.push("/chave-pix")}
            >
              <BsChevronLeft />
            </button>
            <h1>Visualizar chave Pix</h1>
          </div>

        <dl className="chave-pix-detalhe-lista">
          <div className="chave-pix-detalhe-item">
            <span>Tipo de chave</span>
            <strong>{labelTipoChavePix(chave.tipoChavePix)}</strong>
          </div>
          <div className="chave-pix-detalhe-item">
            <span>Valor da chave</span>
            <strong>{chave.chaveValor}</strong>
          </div>
          {recebedor && (
            <div className="chave-pix-detalhe-item">
              <span>Tipo de pessoa</span>
              <strong>{labelTipoRecebedor(recebedor.tipoRecebedor)}</strong>
            </div>
          )}
        </dl>

        <div className="chave-pix-detalhe-acoes">
          <Button
            type="button"
            variant="primary"
            onClick={() => router.push(`/chave-pix/${chave.id}/editar`)}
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
