import "../Inputs/style.css"
import "./style.css"

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

export interface SelectProps {
  label: string
  id: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void
  options: SelectOption[]
  placeholder?: string
  /** Texto de apoio exibido logo abaixo do label */
  description?: string
  required?: boolean
  disabled?: boolean
}

export default function Select(props: SelectProps) {
  const descriptionId = props.description ? `${props.id}-description` : undefined

  return (
    <div className="input-group">
      <label htmlFor={props.id}>{props.label}</label>

      {props.description && (
        <p id={descriptionId} className="input-description">
          {props.description}
        </p>
      )}

      <div className="input-wrapper">
        <select
          id={props.id}
          value={props.value}
          onChange={props.onChange}
          required={props.required}
          disabled={props.disabled}
          aria-describedby={descriptionId}
          className="select-field"
        >
          {props.placeholder && (
            <option value="" disabled>
              {props.placeholder}
            </option>
          )}
          {props.options.map((opt) => (
            <option key={opt.value} value={opt.value} disabled={opt.disabled}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
