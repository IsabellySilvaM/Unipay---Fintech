import "../Inputs/style.css"
import "./style.css"

export interface TextareaProps {
  label: string
  id: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void
  placeholder?: string
  maxLength?: number
  required?: boolean
}

export default function Textarea(props: TextareaProps) {
  const maxLength = props.maxLength ?? 500

  return (
    <div className="input-group textarea-group">
      <label htmlFor={props.id}>{props.label}</label>

      <div className="textarea-wrapper">
        <textarea
          id={props.id}
          value={props.value}
          onChange={props.onChange}
          placeholder={props.placeholder}
          maxLength={maxLength}
          required={props.required}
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
