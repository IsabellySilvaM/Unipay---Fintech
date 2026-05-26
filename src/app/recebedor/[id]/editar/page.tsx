"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { BsChevronLeft } from "react-icons/bs"
import PageLoading from "@/components/PageLoading"
import RecebedorForm, { type RecebedorFormValues } from "@/components/RecebedorForm"
import { useRequireAuth } from "@/hooks/useRequireAuth"
import { getUsuario } from "@/services/auth"
import {
  atualizarRecebedor,
  buscarRecebedor,
  listarRecebedoresDoUsuario,
} from "@/services/recebedor"
import type { Recebedor } from "@/types/recebedor"
import "../../../page.css"
import "../../recebedor.css"

/** Edição — PUT /recebedores/{id} (impede PJ→PF se já existir PF) */
export default function EditarRecebedorPage() {
  const router = useRouter()
  const params = useParams()
  const pronto = useRequireAuth()
  const [recebedor, setRecebedor] = useState<Recebedor | null>(null)
  const [recebedores, setRecebedores] = useState<Recebedor[]>([])
  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState("")

  const id = Number(params.id)

  useEffect(() => {
    if (!pronto || Number.isNaN(id)) return
    const usuario = getUsuario()
    if (!usuario) return

    Promise.all([
      buscarRecebedor(id),
      listarRecebedoresDoUsuario(usuario.id),
    ])
      .then(([rec, lista]) => {
        setRecebedor(rec)
        setRecebedores(lista)
      })
      .catch(() => setErro("Cadastro não encontrado."))
      .finally(() => setCarregando(false))
  }, [pronto, id])

  async function handleSubmit(valores: RecebedorFormValues) {
    const usuario = getUsuario()
    if (!usuario || !recebedor || !valores.tipoRecebedor) return

    setSalvando(true)
    setErro("")

    try {
      await atualizarRecebedor(
        recebedor.id,
        {
          tipoRecebedor: valores.tipoRecebedor,
          nomeFantasia:
            valores.tipoRecebedor === "PJ" ? valores.nomeFantasia : undefined,
          razaoSocial:
            valores.tipoRecebedor === "PJ" ? valores.razaoSocial : undefined,
          cnpj: valores.tipoRecebedor === "PJ" ? valores.cnpj : undefined,
        },
        usuario.id
      )
      router.push(`/recebedor/${recebedor.id}`)
    } catch (e) {
      setErro(
        e instanceof Error ? e.message : "Não foi possível salvar as alterações."
      )
    } finally {
      setSalvando(false)
    }
  }

  if (!pronto || carregando) {
    return <PageLoading />
  }

  const usuario = getUsuario()
  if (!usuario || !recebedor) {
    return (
      <main className="module-page">
        <p className="nova-campanha-erro">{erro || "Cadastro não encontrado."}</p>
      </main>
    )
  }

  return (
    <main className="form-page">
      <div className="form-page-inner">
        <div className="recebedor-form-card form-page-card">
          <div className="form-card-header">
            <button
              type="button"
              className="form-page-voltar nova-campanha-voltar"
              aria-label="Voltar"
              onClick={() => router.push(`/recebedor/${recebedor.id}`)}
            >
              <BsChevronLeft />
            </button>
            <div className="form-card-header-texto">
              <h2>Editar cadastro</h2>
              <p>
                Altere os dados do recebedor. A troca para PF só é permitida se
                não existir outro cadastro físico.
              </p>
            </div>
          </div>

        <RecebedorForm
          usuario={usuario}
          recebedoresExistentes={recebedores}
          idRecebedorAtual={recebedor.id}
          valoresIniciais={{
            tipoRecebedor: recebedor.tipoRecebedor,
            nomeFantasia: recebedor.nomeFantasia ?? "",
            razaoSocial: recebedor.razaoSocial ?? "",
            cnpj: recebedor.cnpj ?? "",
          }}
          textoBotao="Salvar alterações"
          carregando={salvando}
          onSubmit={handleSubmit}
          onCancelar={() => router.push(`/recebedor/${recebedor.id}`)}
        />
        {erro && <p className="recebedor-form-erro">{erro}</p>}
        </div>
      </div>
    </main>
  )
}
