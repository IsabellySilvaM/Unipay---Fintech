"use client"

import { useRouter } from "next/navigation"
import PageLoading from "@/components/PageLoading"
import Button from "@/components/Buttons"
import HomeCampanhaSecao from "@/components/HomeCampanhaSecao"
import { SECOES_CAMPANHAS_HOME } from "@/data/homeCampanhasEstaticas"
import { useRequireAuth } from "@/hooks/useRequireAuth"
import "./page.css"
import "./home.css"

export default function HomePage() {
  const router = useRouter()
  const pronto = useRequireAuth()

  if (!pronto) {
    return <PageLoading />
  }

  return (
    <main className="home-page">
      <section className="home-hero" aria-label="UniPay — campanhas e doações">
        <div className="home-hero-conteudo">
          <h1 className="home-hero-titulo">
            Transforme solidariedade em impacto real.
          </h1>
          <p className="home-hero-texto">
            Crie campanhas, ajude pessoas e transforme vidas através da união.
            Na UniPay, cada contribuição faz a diferença.
          </p>
          <div className="home-hero-acoes">
            <Button
              type="button"
              variant="primary"
              onClick={() => router.push("/campanhas/nova")}
            >
              Criar campanha
            </Button>
          </div>
        </div>

        <div className="home-hero-imagem">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/home.svg"
            alt="Grupo de pessoas colaborando em uma campanha de arrecadação"
            className="home-hero-imagem-foto"
          />
        </div>
      </section>

      {SECOES_CAMPANHAS_HOME.map((secao) => (
        <HomeCampanhaSecao
          key={secao.titulo}
          titulo={secao.titulo}
          descricao={secao.descricao}
          campanhas={secao.campanhas}
        />
      ))}
    </main>
  )
}
