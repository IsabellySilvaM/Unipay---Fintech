"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { BsChevronLeft } from "react-icons/bs"
import PageLoading from "@/components/PageLoading"
import Button from "@/components/Buttons"
import { useRequireAuth } from "@/hooks/useRequireAuth"
import { getUsuario } from "@/services/auth"
import { buscarRecebedor, excluirRecebedor } from "@/services/recebedor"
import type { Recebedor } from "@/types/recebedor"
import { labelTipoRecebedor } from "@/utils/recebedor"
import "../../page.css"
import "../recebedor.css"

/** Visualização de um recebedor — GET /recebedores/{id} */
export default function RecebedorDetalhePage() {
  const router = useRouter()
  const params = useParams()
  const pronto = useRequireAuth()
  const [recebedor, setRecebedor] = useState<Recebedor | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState("")
  const [excluindo, setExcluindo] = useState(false)

  const id = Number(params.id)

  useEffect(() => {
    if (!pronto || Number.isNaN(id)) return

    buscarRecebedor(id)
      .then(setRecebedor)
      .catch(() => setErro("Cadastro não encontrado."))
      .finally(() => setCarregando(false))
  }, [pronto, id])

  async function handleExcluir() {
    const usuario = getUsuario()
    if (!usuario || !recebedor) return
    if (!confirm("Deseja excluir este cadastro de recebedor?")) return

    setExcluindo(true)
    try {
      await excluirRecebedor(recebedor.id, usuario.id)
      router.push("/recebedor")
    } catch {
      setErro("Não foi possível excluir o cadastro.")
    } finally {
      setExcluindo(false)
    }
  }

  if (!pronto || carregando) {
    return <PageLoading />
  }

  const usuario = getUsuario()

  if (erro || !recebedor || !usuario) {
    return (
      <main className="form-page">
        <div className="form-page-inner">
          <p className="nova-campanha-erro">{erro || "Cadastro não encontrado."}</p>
          <button
            type="button"
            className="form-page-voltar nova-campanha-voltar"
            onClick={() => router.push("/recebedor")}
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
        <div className="recebedor-detalhe-card form-page-card">
          <div className="form-card-header">
            <button
              type="button"
              className="nova-campanha-voltar"
              aria-label="Voltar para recebedores"
              onClick={() => router.push("/recebedor")}
            >
              <BsChevronLeft />
            </button>
            <h1>Visualizar cadastro</h1>
          </div>

        <dl className="recebedor-detalhe-lista">
          <div className="recebedor-detalhe-item">
            <span>Tipo de pessoa</span>
            <strong>{labelTipoRecebedor(recebedor.tipoRecebedor)}</strong>
          </div>
          <div className="recebedor-detalhe-item">
            <span>Nome</span>
            <strong>{usuario.nome}</strong>
          </div>
          <div className="recebedor-detalhe-item">
            <span>E-mail</span>
            <strong>{usuario.email}</strong>
          </div>
          <div className="recebedor-detalhe-item">
            <span>CPF</span>
            <strong>{usuario.cpf}</strong>
          </div>
          {recebedor.tipoRecebedor === "PJ" && (
            <>
              <div className="recebedor-detalhe-item">
                <span>Nome fantasia</span>
                <strong>{recebedor.nomeFantasia}</strong>
              </div>
              <div className="recebedor-detalhe-item">
                <span>Razão social</span>
                <strong>{recebedor.razaoSocial}</strong>
              </div>
              <div className="recebedor-detalhe-item">
                <span>CNPJ</span>
                <strong>{recebedor.cnpj}</strong>
              </div>
            </>
          )}
        </dl>

        <div className="recebedor-detalhe-acoes">
          <Button
            type="button"
            variant="primary"
            onClick={() => router.push(`/recebedor/${recebedor.id}/editar`)}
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
