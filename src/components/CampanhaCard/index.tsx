/**
 * Card de campanha — exibe resumo visual para listagem e detalhe.
 * Layout vertical: capa → informações → progresso → estatísticas → rodapé.
 * Quando recebe `href`, o card inteiro vira um link para a página da campanha.
 */
import Link from "next/link"
import { BsHeartFill, BsImage } from "react-icons/bs"
import type { Campanha } from "@/types/campanha"
import { labelStatusCampanha } from "@/types/campanha"
import {
  calcularProgressoCampanha,
  formatarMoeda,
} from "@/utils/moeda"
import "./style.css"

/** Props do card: dados da campanha e link opcional para navegação */
export interface CampanhaCardProps {
  campanha: Campanha
  href?: string
}

export default function CampanhaCard(props: CampanhaCardProps) {
  const { campanha } = props

  const progresso = Math.round(
    calcularProgressoCampanha(campanha.valorArrecadado, campanha.valorMeta)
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
          <div
            className="campanha-card-imagem campanha-card-imagem-placeholder"
            aria-label="Campanha sem foto de capa"
          >
            <BsImage className="campanha-card-placeholder-icone" aria-hidden="true" />
            <span className="campanha-card-placeholder-texto">Sem foto</span>
          </div>
        )}

        <span
          className={`campanha-card-status campanha-card-status--${statusClasse}`}
        >
          {labelStatusCampanha(campanha.status)}
        </span>

        <span className="campanha-card-coracao" aria-hidden="true">
          <BsHeartFill />
        </span>
      </div>

      <div className="campanha-card-corpo">
        <p className="campanha-card-titulo">{campanha.nome}</p>

        <div className="campanha-card-progresso-linha">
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
          <span className="campanha-card-progresso-pct">{progresso}%</span>
        </div>

        <div className="campanha-card-stats">
          <div className="campanha-card-stat">
            <span className="campanha-card-stat-valor campanha-card-stat-valor--destaque">
              {formatarMoeda(campanha.valorArrecadado)}
            </span>
            <span className="campanha-card-stat-label">de</span>
          </div>

          <div className="campanha-card-stat">
            <span className="campanha-card-stat-valor">
              {formatarMoeda(campanha.valorMeta)}
            </span>
            <span className="campanha-card-stat-label">mil</span>
          </div>
        </div>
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
