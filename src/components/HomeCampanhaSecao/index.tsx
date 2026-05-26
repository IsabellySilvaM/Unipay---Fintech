import Link from "next/link"
import MinhaCampanhaCard from "@/components/MinhaCampanhaCard"
import type { CampanhaEstaticaHome } from "@/data/homeCampanhasEstaticas"
import "./style.css"

export interface HomeCampanhaSecaoProps {
  titulo: string
  descricao?: string
  campanhas: CampanhaEstaticaHome[]
  verMaisHref?: string
}

/**
 * Bloco da home com cards no mesmo modelo de "Minhas campanhas" (somente leitura).
 */
export default function HomeCampanhaSecao(props: HomeCampanhaSecaoProps) {
  const verMaisHref = props.verMaisHref ?? "/campanhas"

  return (
    <section className="home-secao-campanhas" aria-labelledby={`secao-${props.titulo}`}>
      <div className="home-secao-cabecalho">
        <div className="home-secao-titulos">
          <h2 id={`secao-${props.titulo}`} className="home-secao-titulo">
            {props.titulo}
          </h2>
          {props.descricao && (
            <p className="home-secao-descricao">{props.descricao}</p>
          )}
        </div>
        <Link href={verMaisHref} className="home-secao-ver-mais">
          Ver mais →
        </Link>
      </div>

      <ul className="home-secao-grid">
        {props.campanhas.map((campanha) => (
          <li key={campanha.id}>
            <MinhaCampanhaCard campanha={campanha} somenteVisualizacao />
          </li>
        ))}
      </ul>
    </section>
  )
}
