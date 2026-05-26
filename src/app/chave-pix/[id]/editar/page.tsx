"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { BsChevronLeft } from "react-icons/bs"
import PageLoading from "@/components/PageLoading"
import ChavePixForm, { type ChavePixFormValues } from "@/components/ChavePixForm"
import { useRequireAuth } from "@/hooks/useRequireAuth"
import { getUsuario } from "@/services/auth"
import { atualizarChavePix, buscarChavePix } from "@/services/chavePix"
import { buscarRecebedor, listarRecebedoresDoUsuario } from "@/services/recebedor"
import type { ChavePix } from "@/types/chavePix"
import type { Recebedor } from "@/types/recebedor"
import "../../../page.css"
import "../../chave-pix.css"

export default function EditarChavePixPage() {
  const router = useRouter()
  const params = useParams()
  const pronto = useRequireAuth()
  const [chave, setChave] = useState<ChavePix | null>(null)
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
      buscarChavePix(id),
      listarRecebedoresDoUsuario(usuario.id),
    ])
      .then(async ([c, lista]) => {
        setChave(c)
        setRecebedores(lista)
        const rec = await buscarRecebedor(c.idRecebedor)
        setRecebedor(rec)
      })
      .catch(() => setErro("Chave não encontrada."))
      .finally(() => setCarregando(false))
  }, [pronto, id])

  async function handleSubmit(valores: ChavePixFormValues) {
    if (!chave || !valores.tipoChavePix) return

    setSalvando(true)
    setErro("")

    try {
      await atualizarChavePix(
        chave.id,
        {
          tipoChavePix: valores.tipoChavePix,
          chaveValor: valores.chaveValor,
        },
        chave.idRecebedor
      )
      router.push(`/chave-pix/${chave.id}`)
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível salvar.")
    } finally {
      setSalvando(false)
    }
  }

  if (!pronto || carregando) {
    return <PageLoading />
  }

  if (!chave || !recebedor) {
    return (
      <main className="module-page">
        <p className="nova-campanha-erro">{erro || "Chave não encontrada."}</p>
      </main>
    )
  }

  return (
    <main className="form-page">
      <div className="form-page-inner">
        <div className="chave-pix-form-card form-page-card">
          <div className="form-card-header">
            <button
              type="button"
              className="form-page-voltar nova-campanha-voltar"
              aria-label="Voltar"
              onClick={() => router.push(`/chave-pix/${chave.id}`)}
            >
              <BsChevronLeft />
            </button>
            <div className="form-card-header-texto">
              <h2>Editar chave Pix</h2>
              <p>Atualize o tipo e o valor da chave.</p>
            </div>
          </div>

        <ChavePixForm
          recebedores={recebedores}
          nomeUsuario={getUsuario()?.nome ?? ""}
          idRecebedorFixo={chave.idRecebedor}
          valoresIniciais={{
            tipoPessoa: recebedor.tipoRecebedor,
            idRecebedor: String(chave.idRecebedor),
            tipoChavePix: chave.tipoChavePix,
            chaveValor: chave.chaveValor,
          }}
          textoBotao="Salvar alterações"
          carregando={salvando}
          onSubmit={handleSubmit}
          onCancelar={() => router.push(`/chave-pix/${chave.id}`)}
        />
        {erro && <p className="chave-pix-form-erro">{erro}</p>}
        </div>
      </div>
    </main>
  )
}
