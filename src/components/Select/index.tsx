import "../Inputs/style.css"
import "./style.css"

export interface SelectOption {
  value: string
  label: string
}

export interface SelectProps {
  label: string
  id: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void
  options: SelectOption[]
  placeholder?: string
  required?: boolean
  disabled?: boolean
}

export default function Select(props: SelectProps) {
  return (
    <div className="input-group">
      <label htmlFor={props.id}>{props.label}</label>

      <div className="input-wrapper">
        <select
          id={props.id}
          value={props.value}
          onChange={props.onChange}
          required={props.required}
          disabled={props.disabled}
          className="select-field"
        >
          {props.placeholder && (
            <option value="" disabled>
              {props.placeholder}
            </option>
          )}
          {props.options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
