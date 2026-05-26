"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import PageLoading from "@/components/PageLoading"
import PageHeader from "@/components/PageHeader"
import RecebedorForm, { type RecebedorFormValues } from "@/components/RecebedorForm"
import Modal from "@/components/Modal"
import Button from "@/components/Buttons"
import { useRequireAuth } from "@/hooks/useRequireAuth"
import { getUsuario } from "@/services/auth"
import {
  cadastrarRecebedor,
  listarRecebedoresDoUsuario,
} from "@/services/recebedor"
import type { Recebedor } from "@/types/recebedor"
import "../../page.css"
import "../recebedor.css"

/** Criação de recebedor — POST /recebedores */
export default function NovoRecebedorPage() {
  const router = useRouter()
  const pronto = useRequireAuth()
  const [recebedores, setRecebedores] = useState<Recebedor[]>([])
  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState("")
  const [modalAberta, setModalAberta] = useState(false)
  const [recebedorCriado, setRecebedorCriado] = useState<Recebedor | null>(null)

  useEffect(() => {
    if (!pronto) return
    const usuario = getUsuario()
    if (!usuario) return

    listarRecebedoresDoUsuario(usuario.id)
      .then(setRecebedores)
      .finally(() => setCarregando(false))
  }, [pronto])

  async function handleSubmit(valores: RecebedorFormValues) {
    const usuario = getUsuario()
    if (!usuario || !valores.tipoRecebedor) return

    setSalvando(true)
    setErro("")

    try {
      const criado = await cadastrarRecebedor({
        idUsuario: usuario.id,
        tipoRecebedor: valores.tipoRecebedor,
        nomeFantasia:
          valores.tipoRecebedor === "PJ" ? valores.nomeFantasia : undefined,
        razaoSocial:
          valores.tipoRecebedor === "PJ" ? valores.razaoSocial : undefined,
        cnpj: valores.tipoRecebedor === "PJ" ? valores.cnpj : undefined,
      })
      setRecebedorCriado(criado)
      setModalAberta(true)
    } catch (e) {
      setErro(
        e instanceof Error ? e.message : "Não foi possível criar o cadastro."
      )
    } finally {
      setSalvando(false)
    }
  }

  if (!pronto || carregando) {
    return <PageLoading />
  }

  const usuario = getUsuario()
  if (!usuario) return null

  return (
    <main className="form-page">
      <div className="form-page-inner">
        <PageHeader
          titulo="Criar cadastro de recebedor"
          descricao="Escolha pessoa física ou jurídica conforme as regras do sistema."
        />

        <div className="recebedor-form-card">
        <RecebedorForm
          usuario={usuario}
          recebedoresExistentes={recebedores}
          textoBotao="Criar cadastro"
          carregando={salvando}
          onSubmit={handleSubmit}
          onCancelar={() => router.push("/recebedor")}
        />
        {erro && <p className="recebedor-form-erro">{erro}</p>}
        </div>
      </div>

      <Modal
        aberto={modalAberta}
        titulo="Cadastro criado com sucesso!"
        onFechar={() => setModalAberta(false)}
      >
        <p className="modal-texto">O que você deseja fazer agora?</p>
        <div className="modal-acoes">
          <Button
            type="button"
            variant="outline"
            fullWidth
            onClick={() => router.push("/")}
          >
            Voltar
          </Button>
          <Button
            type="button"
            variant="primary"
            fullWidth
            onClick={() => {
              if (recebedorCriado) {
                router.push(`/recebedor/${recebedorCriado.id}`)
              }
            }}
          >
            Ver cadastro
          </Button>
        </div>
      </Modal>
    </main>
  )
}
