import "./style.css"

export interface InputProps {
  label: string
  id: string
  type: string
  value: string
  description?: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  placeholder?: string
  required?: boolean
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"]
  min?: string | number
  step?: string | number
  /**
   * Limite de caracteres do input.
   * Útil para manter o front alinhado a regras de UX, sem depender de validação do back.
   */
  maxLength?: number
  readOnly?: boolean
  icon?: React.ReactNode
  iconPosition?: "left" | "right"
}

export default function Input(props: InputProps) {
  const iconPosition = props.iconPosition ?? "left"
  const hasIcon = Boolean(props.icon)
  // Texto de ajuda (opcional) logo abaixo do input
  const descriptionId = props.description ? `${props.id}-description` : undefined

  return (
    <div className="input-group">
      <label htmlFor={props.id}>{props.label}</label>

      {/* Descrição/ajuda logo abaixo do título do input (opcional) */}
      {props.description && (
        <p id={descriptionId} className="input-description">
          {props.description}
        </p>
      )}

      <div
        className={`input-wrapper ${hasIcon ? `has-icon icon-${iconPosition}` : ""}`}
      >
        {hasIcon && iconPosition === "left" && (
          <span className="input-icon" aria-hidden="true">
            {props.icon}
          </span>
        )}

        <input
          id={props.id}
          type={props.type}
          value={props.value}
          onChange={props.onChange}
          placeholder={props.placeholder}
          required={props.required}
          inputMode={props.inputMode}
          min={props.min}
          step={props.step}
          maxLength={props.maxLength}
          readOnly={props.readOnly}
          aria-describedby={descriptionId}
          className="input-field"
        />

        {hasIcon && iconPosition === "right" && (
          <span className="input-icon" aria-hidden="true">
            {props.icon}
          </span>
        )}
      </div>

    </div>
  )
}
