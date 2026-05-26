"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import PageLoading from "@/components/PageLoading"
import PageHeader from "@/components/PageHeader"
import EmptyState from "@/components/EmptyState"
import RecebedorCard from "@/components/RecebedorCard"
import Button from "@/components/Buttons"
import { useRequireAuth } from "@/hooks/useRequireAuth"
import { getUsuario } from "@/services/auth"
import { listarRecebedoresDoUsuario } from "@/services/recebedor"
import type { Recebedor } from "@/types/recebedor"
import { usuarioJaTemPf } from "@/utils/recebedor"
import "../page.css"
import "./recebedor.css"

/**
 * Módulo Recebedor — listagem dos cadastros do usuário (RF04 / RF07).
 */
export default function RecebedorPage() {
  const router = useRouter()
  const pronto = useRequireAuth()
  const [recebedores, setRecebedores] = useState<Recebedor[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState("")

  useEffect(() => {
    if (!pronto) return

    async function carregar() {
      const usuario = getUsuario()
      if (!usuario) return

      setCarregando(true)
      setErro("")
      try {
        const lista = await listarRecebedoresDoUsuario(usuario.id)
        setRecebedores(lista)
      } catch {
        setErro("Não foi possível carregar seus cadastros de recebedor.")
      } finally {
        setCarregando(false)
      }
    }

    carregar()
  }, [pronto])

  if (!pronto || carregando) {
    return <PageLoading />
  }

  const podeCriarPf = !usuarioJaTemPf(recebedores)
  const usuario = getUsuario()

  return (
    <main className="module-page">
      <PageHeader
        titulo="Recebedor"
        descricao="Gerencie seus cadastros de recebedor para receber doações nas campanhas."
        acao={
          <Button
            type="button"
            variant="primary"
            onClick={() => router.push("/recebedor/novo")}
          >
            Criar cadastro
          </Button>
        }
      />

      {erro && <p className="nova-campanha-erro">{erro}</p>}

      {!erro && recebedores.length === 0 && (
        <EmptyState
          titulo="Você ainda não possui cadastro de recebedor"
          descricao="Crie um cadastro de pessoa física ou jurídica para começar a receber doações."
          acao={
            <Button
              type="button"
              variant="primary"
              onClick={() => router.push("/recebedor/novo")}
            >
              Criar cadastro
            </Button>
          }
        />
      )}

      {!erro && recebedores.length > 0 && (
        <div className="recebedor-grid">
          {recebedores.map((recebedor) => (
            <RecebedorCard
              key={recebedor.id}
              recebedor={recebedor}
              nomeUsuario={usuario?.nome ?? ""}
              cpfUsuario={usuario?.cpf ?? ""}
              href={`/recebedor/${recebedor.id}`}
            />
          ))}
        </div>
      )}

      {!podeCriarPf && recebedores.length > 0 && (
        <p className="input-description" style={{ marginTop: 16 }}>
          Você já possui cadastro de Pessoa Física. Novos cadastros devem ser Pessoa Jurídica.
        </p>
      )}
    </main>
  )
}
