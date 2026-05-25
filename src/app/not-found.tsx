// Tela exibida quando a URL não existe (ex: /logn em vez de /login)

import Link from "next/link"
import "./page.css"

export default function NotFound() {
  return (
    <main className="page-content">
      <h1>Página não encontrada</h1>
      <p>
        Verifique o endereço digitado ou{" "}
        <Link href="/">volte para o início</Link>.
      </p>
    </main>
  )
}
