import "./style.css"

/**
 * Cabeçalho padrão das páginas internas (título + descrição + ação opcional).
 */
export interface PageHeaderProps {
  titulo: string
  descricao: string
  acao?: React.ReactNode
}

export default function PageHeader(props: PageHeaderProps) {
  return (
    <header className="page-header">
      <div className="page-header-texto">
        <h1>{props.titulo}</h1>
        <p>{props.descricao}</p>
      </div>
      {props.acao && <div className="page-header-acao">{props.acao}</div>}
    </header>
  )
}
