"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import PageLoading from "@/components/PageLoading"
import PageHeader from "@/components/PageHeader"
import ChavePixForm, { type ChavePixFormValues } from "@/components/ChavePixForm"
import Modal from "@/components/Modal"
import Button from "@/components/Buttons"
import { useRequireAuth } from "@/hooks/useRequireAuth"
import { getUsuario } from "@/services/auth"
import { cadastrarChavePix } from "@/services/chavePix"
import { listarRecebedoresDoUsuario } from "@/services/recebedor"
import type { Recebedor } from "@/types/recebedor"
import "../../page.css"
import "../chave-pix.css"

export default function NovaChavePixPage() {
  const router = useRouter()
  const pronto = useRequireAuth()
  const [recebedores, setRecebedores] = useState<Recebedor[]>([])
  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState("")
  const [modalSemRecebedor, setModalSemRecebedor] = useState(false)

  useEffect(() => {
    if (!pronto) return
    const usuario = getUsuario()
    if (!usuario) return

    listarRecebedoresDoUsuario(usuario.id)
      .then((lista) => {
        setRecebedores(lista)
        if (lista.length === 0) setModalSemRecebedor(true)
      })
      .finally(() => setCarregando(false))
  }, [pronto])

  async function handleSubmit(valores: ChavePixFormValues) {
    if (!valores.tipoChavePix || !valores.idRecebedor) return

    setSalvando(true)
    setErro("")

    try {
      const criada = await cadastrarChavePix({
        idRecebedor: Number(valores.idRecebedor),
        tipoChavePix: valores.tipoChavePix,
        chaveValor: valores.chaveValor,
      })
      router.push(`/chave-pix/${criada.id}`)
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível criar a chave.")
    } finally {
      setSalvando(false)
    }
  }

  if (!pronto || carregando) {
    return <PageLoading />
  }

  return (
    <main className="form-page">
      <div className="form-page-inner">
        <PageHeader
          titulo="Criar chave Pix"
          descricao="Vincule uma chave ao recebedor que receberá as doações."
        />

        <div className="chave-pix-form-card">
        <ChavePixForm
          recebedores={recebedores}
          nomeUsuario={getUsuario()?.nome ?? ""}
          textoBotao="Criar chave"
          carregando={salvando}
          onSubmit={handleSubmit}
          onCancelar={() => router.push("/chave-pix")}
        />
        {erro && <p className="chave-pix-form-erro">{erro}</p>}
        </div>
      </div>

      <Modal
        aberto={modalSemRecebedor}
        titulo="Cadastro de recebedor necessário"
        onFechar={() => router.push("/chave-pix")}
      >
        <p className="modal-texto">
          Cadastre um recebedor antes de criar uma chave Pix.
        </p>
        <div className="modal-acoes">
          <Button
            type="button"
            variant="outline"
            fullWidth
            onClick={() => router.push("/chave-pix")}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            variant="primary"
            fullWidth
            onClick={() => router.push("/recebedor")}
          >
            Ir para Recebedor
          </Button>
        </div>
      </Modal>
    </main>
  )
}
