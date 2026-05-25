"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"
import Navbar from "@/components/Navbar"

export default function AppShell({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const isLogin = pathname === "/login"

  useEffect(() => {
    if (isLogin) {
      document.body.classList.add("login-active")
    } else {
      document.body.classList.remove("login-active")
    }

    return () => {
      document.body.classList.remove("login-active")
    }
  }, [isLogin])

  return (
    <>
      {!isLogin && <Navbar />}
      {children}
    </>
  )
}
