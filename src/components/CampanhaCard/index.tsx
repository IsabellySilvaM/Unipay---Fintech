import Link from "next/link"
import { BsHeartFill } from "react-icons/bs"
import type { Campanha } from "@/types/campanha"
import { labelStatusCampanha } from "@/types/campanha"
import {
  calcularProgressoCampanha,
  formatarMoeda,
} from "@/utils/moeda"
import "./style.css"

export interface CampanhaCardProps {
  campanha: Campanha
  href?: string
}

export default function CampanhaCard(props: CampanhaCardProps) {
  const { campanha } = props
  const progresso = calcularProgressoCampanha(
    campanha.valorArrecadado,
    campanha.valorMeta
  )
  const statusClasse = campanha.status ? "ativa" : "encerrada"

  const conteudo = (
    <article className="campanha-card">
      <div className="campanha-card-capa">
        {campanha.capaUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={campanha.capaUrl}
            alt={`Capa da campanha ${campanha.nome}`}
            className="campanha-card-imagem"
          />
        ) : (
          <div className="campanha-card-imagem campanha-card-imagem-placeholder" />
        )}
        <span className="campanha-card-coracao" aria-hidden="true">
          <BsHeartFill />
        </span>
      </div>

      <div className="campanha-card-cabecalho">
        <p className="campanha-card-titulo">{campanha.nome}</p>
        <span className={`campanha-card-status campanha-card-status--${statusClasse}`}>
          {labelStatusCampanha(campanha.status)}
        </span>
      </div>

      <p className="campanha-card-valores">
        <span className="campanha-card-arrecadado">
          {formatarMoeda(campanha.valorArrecadado)}
        </span>
        <span className="campanha-card-meta">
          {" "}
          de {formatarMoeda(campanha.valorMeta)}
        </span>
      </p>

      <div
        className="campanha-card-progresso"
        role="progressbar"
        aria-valuenow={progresso}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Progresso da arrecadação"
      >
        <span
          className="campanha-card-progresso-preenchido"
          style={{ width: `${progresso}%` }}
        />
      </div>
    </article>
  )

  if (props.href) {
    return (
      <Link href={props.href} className="campanha-card-link">
        {conteudo}
      </Link>
    )
  }

  return conteudo
}
