/**
 * Card de "Minhas campanhas" — sem imagem, com status e botão de editar.
 * Modo `somenteVisualizacao`: home (sem editar, sem status, sem links).
 */
import Link from "next/link"
import { BsPencil } from "react-icons/bs"
import type { Campanha } from "@/types/campanha"
import {
  labelStatusCampanhaUi,
  obterStatusCampanhaUi,
} from "@/utils/campanhaStatus"
import { calcularProgressoCampanha, formatarMoeda } from "@/utils/moeda"
import "./style.css"

export interface MinhaCampanhaCardProps {
  campanha: Campanha
  href?: string
  hrefEditar?: string
  /** Vitrine da home: apenas título, valores e progresso */
  somenteVisualizacao?: boolean
}

export default function MinhaCampanhaCard(props: MinhaCampanhaCardProps) {
  const { campanha, somenteVisualizacao } = props
  const statusUi = obterStatusCampanhaUi(campanha)
  const progresso = Math.round(
    calcularProgressoCampanha(campanha.valorArrecadado, campanha.valorMeta)
  )

  return (
    <article className="minha-campanha-card">
      <div className="minha-campanha-card-topo">
        {somenteVisualizacao ? (
          <h3 className="minha-campanha-card-titulo">{campanha.nome}</h3>
        ) : (
          <>
            <Link href={props.href!} className="minha-campanha-card-titulo-link">
              <h3>{campanha.nome}</h3>
            </Link>
            <Link
              href={props.hrefEditar!}
              className="minha-campanha-card-editar"
              aria-label="Editar campanha"
            >
              <BsPencil />
            </Link>
          </>
        )}
      </div>

      {!somenteVisualizacao && (
        <span
          className={`minha-campanha-card-status minha-campanha-card-status--${statusUi}`}
        >
          {labelStatusCampanhaUi(statusUi)}
        </span>
      )}

      <p className="minha-campanha-card-valores">
        <span className="minha-campanha-card-arrecadado">
          {formatarMoeda(campanha.valorArrecadado)}
        </span>
        <span className="minha-campanha-card-meta">
          {" "}
          de {formatarMoeda(campanha.valorMeta)}
        </span>
      </p>

      <div className="minha-campanha-card-progresso-linha">
        <div
          className="minha-campanha-card-progresso"
          role="progressbar"
          aria-valuenow={progresso}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <span
            className="minha-campanha-card-progresso-preenchido"
            style={{ width: `${progresso}%` }}
          />
        </div>
        <span className="minha-campanha-card-progresso-pct">{progresso}%</span>
      </div>
    </article>
  )
}
