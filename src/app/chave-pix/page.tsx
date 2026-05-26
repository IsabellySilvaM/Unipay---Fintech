"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import PageLoading from "@/components/PageLoading"
import PageHeader from "@/components/PageHeader"
import EmptyState from "@/components/EmptyState"
import ChavePixCard from "@/components/ChavePixCard"
import Button from "@/components/Buttons"
import Modal from "@/components/Modal"
import { useRequireAuth } from "@/hooks/useRequireAuth"
import { getUsuario } from "@/services/auth"
import { listarChavesDoUsuario } from "@/services/chavePix"
import { listarRecebedoresDoUsuario } from "@/services/recebedor"
import type { ChavePix } from "@/types/chavePix"
import type { Recebedor } from "@/types/recebedor"
import "../page.css"
import "./chave-pix.css"

/** Módulo Chave Pix — listagem (GET /chaves-pix por recebedor) */
export default function ChavePixPage() {
  const router = useRouter()
  const pronto = useRequireAuth()
  const [chaves, setChaves] = useState<ChavePix[]>([])
  const [recebedores, setRecebedores] = useState<Recebedor[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState("")
  const [modalSemRecebedor, setModalSemRecebedor] = useState(false)

  useEffect(() => {
    if (!pronto) return

    async function carregar() {
      const usuario = getUsuario()
      if (!usuario) return

      setCarregando(true)
      try {
        const [listaRec, listaChaves] = await Promise.all([
          listarRecebedoresDoUsuario(usuario.id),
          listarChavesDoUsuario(usuario.id),
        ])
        setRecebedores(listaRec)
        setChaves(listaChaves)
      } catch {
        setErro("Não foi possível carregar suas chaves Pix.")
      } finally {
        setCarregando(false)
      }
    }

    carregar()
  }, [pronto])

  function handleCriar() {
    if (recebedores.length === 0) {
      setModalSemRecebedor(true)
      return
    }
    router.push("/chave-pix/nova")
  }

  const mapaRecebedor = new Map(recebedores.map((r) => [r.id, r]))

  if (!pronto || carregando) {
    return <PageLoading />
  }

  return (
    <main className="module-page">
      <PageHeader
        titulo="Chave Pix"
        descricao="Cadastre e gerencie as chaves Pix vinculadas aos seus recebedores."
        acao={
          <Button type="button" variant="primary" onClick={handleCriar}>
            Criar chave Pix
          </Button>
        }
      />

      {erro && <p className="nova-campanha-erro">{erro}</p>}

      {!erro && chaves.length === 0 && (
        <EmptyState
          titulo="Nenhuma chave Pix cadastrada"
          descricao="Cadastre uma chave para receber doações nas suas campanhas."
          acao={
            <Button type="button" variant="primary" onClick={handleCriar}>
              Criar chave Pix
            </Button>
          }
        />
      )}

      {!erro && chaves.length > 0 && (
        <div className="chave-pix-grid">
          {chaves.map((chave) => (
            <ChavePixCard
              key={chave.id}
              chave={chave}
              recebedor={mapaRecebedor.get(chave.idRecebedor)}
              href={`/chave-pix/${chave.id}`}
            />
          ))}
        </div>
      )}

      <Modal
        aberto={modalSemRecebedor}
        titulo="Cadastro de recebedor necessário"
        onFechar={() => setModalSemRecebedor(false)}
      >
        <p className="modal-texto">
          Para cadastrar uma chave Pix, você precisa ter ao menos um recebedor ativo.
        </p>
        <div className="modal-acoes">
          <Button
            type="button"
            variant="outline"
            fullWidth
            onClick={() => setModalSemRecebedor(false)}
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
