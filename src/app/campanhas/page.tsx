"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { BsSearch } from "react-icons/bs"
import PageLoading from "@/components/PageLoading"
import MinhaCampanhaCard from "@/components/MinhaCampanhaCard"
import PageHeader from "@/components/PageHeader"
import EmptyState from "@/components/EmptyState"
import Button from "@/components/Buttons"
import Modal from "@/components/Modal"
import { useRequireAuth } from "@/hooks/useRequireAuth"
import { getUsuario } from "@/services/auth"
import { listarCampanhasDoUsuario } from "@/services/campanha"
import { listarChavesDoUsuario } from "@/services/chavePix"
import { listarRecebedoresDoUsuario } from "@/services/recebedor"
import type { Campanha } from "@/types/campanha"
import { filtrarCampanhasPorTermo } from "@/utils/campanhaBusca"
import "../page.css"
import "./campanhas.css"

export default function CampanhasPage() {
  const router = useRouter()
  const pronto = useRequireAuth()

  const [campanhas, setCampanhas] = useState<Campanha[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState("")

  // Termo digitado na barra de pesquisa (filtro local por enquanto)
  const [termoBusca, setTermoBusca] = useState("")
  const [modalDependencia, setModalDependencia] = useState<"recebedor" | "chave" | null>(
    null
  )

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

  // Recalcula a lista exibida sempre que campanhas ou o termo de busca mudam
  const campanhasFiltradas = useMemo(
    () => filtrarCampanhasPorTermo(campanhas, termoBusca),
    [campanhas, termoBusca]
  )

  async function handleCriarCampanha() {
    const usuario = getUsuario()
    if (!usuario) return

    try {
      const recebedores = await listarRecebedoresDoUsuario(usuario.id)
      if (recebedores.length === 0) {
        setModalDependencia("recebedor")
        return
      }
      const chaves = await listarChavesDoUsuario(usuario.id)
      if (chaves.length === 0) {
        setModalDependencia("chave")
        return
      }
      router.push("/campanhas/nova")
    } catch {
      setErro("Não foi possível verificar seus dados.")
    }
  }

  if (!pronto || carregando) {
    return <PageLoading />
  }

  return (
    <main className="module-page campanhas-page">
      <PageHeader
        titulo="Minhas campanhas"
        descricao="Gerencie as campanhas que você criou e acompanhe o progresso de cada uma."
        acao={
          <Button type="button" variant="primary" onClick={handleCriarCampanha}>
            Criar campanha
          </Button>
        }
      />

      {erro && <p className="campanhas-erro">{erro}</p>}


      {!erro && campanhas.length === 0 && (
        <EmptyState
          titulo="Nenhuma campanha criada"
          descricao="Você ainda não criou nenhuma campanha. Comece agora e arrecade fundos."
          acao={
            <Button type="button" variant="primary" onClick={handleCriarCampanha}>
              Criar campanha
            </Button>
          }
        />
      )}

      {/* Nenhum resultado para o termo digitado (lista original não está vazia) */}
      {!erro && campanhas.length > 0 && campanhasFiltradas.length === 0 && (
        <div className="campanhas-vazio">
          <p>
            Nenhuma campanha encontrada para &quot;{termoBusca.trim()}&quot;.
          </p>
        </div>
      )}

      {!erro && campanhasFiltradas.length > 0 && (
        <div className="campanhas-grid">
          {campanhasFiltradas.map((campanha) => (
            <MinhaCampanhaCard
              key={campanha.id}
              campanha={campanha}
              href={`/campanhas/${campanha.id}`}
              hrefEditar={`/campanhas/${campanha.id}/editar`}
            />
          ))}
        </div>
      )}
      <Modal
        aberto={modalDependencia !== null}
        titulo={
          modalDependencia === "recebedor"
            ? "Cadastro de recebedor necessário"
            : "Chave Pix necessária"
        }
        onFechar={() => setModalDependencia(null)}
      >
        <p className="modal-texto">
          {modalDependencia === "recebedor"
            ? "Para criar uma campanha, cadastre um recebedor primeiro."
            : "Para criar uma campanha, cadastre ao menos uma chave Pix."}
        </p>
        <div className="modal-acoes">
          <Button
            type="button"
            variant="outline"
            fullWidth
            onClick={() => setModalDependencia(null)}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            variant="primary"
            fullWidth
            onClick={() =>
              router.push(modalDependencia === "recebedor" ? "/recebedor" : "/chave-pix")
            }
          >
            {modalDependencia === "recebedor" ? "Ir para Recebedor" : "Ir para Chave Pix"}
          </Button>
        </div>
      </Modal>
    </main>
  )
}
