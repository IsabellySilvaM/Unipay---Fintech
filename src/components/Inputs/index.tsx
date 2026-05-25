import "./style.css"

export interface InputProps {
  label: string
  id: string
  type: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  placeholder?: string
  required?: boolean
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"]
  min?: string | number
  step?: string | number
  icon?: React.ReactNode
  iconPosition?: "left" | "right"
}

export default function Input(props: InputProps) {
  const iconPosition = props.iconPosition ?? "left"
  const hasIcon = Boolean(props.icon)

  return (
    <div className="input-group">
      <label htmlFor={props.id}>{props.label}</label>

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
