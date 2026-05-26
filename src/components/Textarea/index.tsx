import "../Inputs/style.css"
import "./style.css"

export interface TextareaProps {
  label: string
  id: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void
  placeholder?: string
  /** Texto de apoio exibido logo abaixo do label */
  description?: string
  maxLength?: number
  required?: boolean
}

export default function Textarea(props: TextareaProps) {
  const maxLength = props.maxLength ?? 500
  const descriptionId = props.description ? `${props.id}-description` : undefined

  return (
    <div className="input-group textarea-group">
      <label htmlFor={props.id}>{props.label}</label>

      {props.description && (
        <p id={descriptionId} className="input-description">
          {props.description}
        </p>
      )}

      <div className="textarea-wrapper">
        <textarea
          id={props.id}
          value={props.value}
          onChange={props.onChange}
          placeholder={props.placeholder}
          maxLength={maxLength}
          required={props.required}
          aria-describedby={descriptionId}
          className="textarea-field"
          rows={4}
        />
        <span className="textarea-contador" aria-live="polite">
          {props.value.length}/{maxLength}
        </span>
      </div>
    </div>
  )
}
