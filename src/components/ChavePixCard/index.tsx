import Link from "next/link"
import type { ChavePix } from "@/types/chavePix"
import type { Recebedor } from "@/types/recebedor"
import { labelTipoChavePix } from "@/utils/chavePix"
import { labelTipoRecebedor } from "@/utils/recebedor"
import "./style.css"

export interface ChavePixCardProps {
  chave: ChavePix
  recebedor?: Recebedor
  href: string
}

/** Card de chave Pix na listagem */
export default function ChavePixCard(props: ChavePixCardProps) {
  const { chave, recebedor } = props

  return (
    <Link href={props.href} className="chave-pix-card-link">
      <article className="chave-pix-card">
        <p className="chave-pix-card-tipo">{labelTipoChavePix(chave.tipoChavePix)}</p>
        <p className="chave-pix-card-valor">{chave.chaveValor}</p>
        {recebedor && (
          <p className="chave-pix-card-pessoa">
            {labelTipoRecebedor(recebedor.tipoRecebedor)}
          </p>
        )}
      </article>
    </Link>
  )
}
