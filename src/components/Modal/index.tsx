import "./style.css"

export interface ModalProps {
  aberto: boolean
  titulo: string
  children: React.ReactNode
  onFechar?: () => void
}

export default function Modal(props: ModalProps) {
  if (!props.aberto) return null

  return (
    <div
      className="modal-overlay"
      role="presentation"
      onClick={props.onFechar}
      onKeyDown={(e) => {
        if (e.key === "Escape") props.onFechar?.()
      }}
    >
      <div
        className="modal-conteudo"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-titulo"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="modal-titulo" className="modal-titulo">
          {props.titulo}
        </h2>
        {props.children}
      </div>
    </div>
  )
}
