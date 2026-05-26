import "./style.css"

/**
 * Estado vazio centralizado (listas sem registros).
 */
export interface EmptyStateProps {
  titulo: string
  descricao: string
  acao?: React.ReactNode
}

export default function EmptyState(props: EmptyStateProps) {
  return (
    <div className="empty-state-container">
      <div className="empty-state">
        <h2>{props.titulo}</h2>
        <p>{props.descricao}</p>
        {/* {props.acao && <div className="empty-state-acao">{props.acao}</div>} */}
      </div>
    </div>
  )
}
