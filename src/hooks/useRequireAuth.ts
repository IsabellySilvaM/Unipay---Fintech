"use client"

// Hook reutilizável: protege páginas que exigem login.
// Se não houver usuário salvo, redireciona para /login.

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getUsuario } from "@/services/auth"

export function useRequireAuth() {
  const router = useRouter()
  const [pronto, setPronto] = useState(false)

  useEffect(() => {
    const usuario = getUsuario()

    // Sem usuário = não logou → manda para login
    if (!usuario) {
      router.replace("/login")
      return
    }

    // Com usuário = pode mostrar a página
    setPronto(true)
  }, [router])

  // false = ainda verificando | true = liberado para renderizar
  return pronto
}
