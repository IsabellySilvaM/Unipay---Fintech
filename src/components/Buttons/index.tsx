import "./style.css"

export type ButtonVariant = "primary" | "secondary" | "outline"

export interface ButtonProps {
  children: React.ReactNode
  variant?: ButtonVariant
  type?: "button" | "submit" | "reset"
  onClick?: () => void
  disabled?: boolean
  fullWidth?: boolean
}

export default function Button(props: ButtonProps) {
  const variant = props.variant ?? "primary"

  return (
    <button
      type={props.type ?? "button"}
      onClick={props.onClick}
      disabled={props.disabled}
      className={`btn btn-${variant} ${props.fullWidth ? "btn-full" : ""}`}
    >
      {props.children}
    </button>
  )
}
