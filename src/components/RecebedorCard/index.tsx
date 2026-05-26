import Link from "next/link"
import type { Recebedor } from "@/types/recebedor"
import { labelTipoRecebedor } from "@/utils/recebedor"
import "./style.css"

export interface RecebedorCardProps {
  recebedor: Recebedor
  /** Nome do usuário dono do cadastro (vem do perfil, não do recebedor) */
  nomeUsuario: string
  /** CPF do usuário */
  cpfUsuario: string
  href: string
}

/** Formata CPF para exibição (11 dígitos → 000.000.000-00) */
function formatarCpf(cpf: string): string {
  const digitos = cpf.replace(/\D/g, "")
  if (digitos.length !== 11) return cpf
  return digitos.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")
}

/** Formata CNPJ para exibição (14 dígitos → 00.000.000/0000-00) */
function formatarCnpj(cnpj: string): string {
  const digitos = cnpj.replace(/\D/g, "")
  if (digitos.length !== 14) return cnpj
  return digitos.replace(
    /(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/,
    "$1.$2.$3/$4-$5"
  )
}

/**
 * Card na listagem: nome do usuário, tipo de pessoa e documento (CPF ou CNPJ).
 */
export default function RecebedorCard(props: RecebedorCardProps) {
  const { recebedor } = props
  const ehPj = recebedor.tipoRecebedor === "PJ"
  const documento = ehPj
    ? `CNPJ: ${formatarCnpj(recebedor.cnpj ?? "")}`
    : `CPF: ${formatarCpf(props.cpfUsuario)}`

  return (
    <Link href={props.href} className="recebedor-card-link">
      <article className="recebedor-card">
        <div className="recebedor-card-header">
          <h3 className="recebedor-card-titulo">{props.nomeUsuario}</h3>
          <span className="recebedor-card-badge">Ativo</span>
        </div>

        <p className="recebedor-card-tipo">
          {labelTipoRecebedor(recebedor.tipoRecebedor)}
        </p>
        <p className="recebedor-card-documento">{documento}</p>
      </article>
    </Link>
  )
}
