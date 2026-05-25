"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Input from "@/components/Inputs"
import Button from "@/components/Buttons"
import { BsPerson } from "react-icons/bs"
import Image from "next/image"
import { getUsuario, logout, saveUsuario } from "@/services/auth"
import { login } from "@/services/usuario"
import "./login.css"

export default function LoginPage() {
  const router = useRouter()

  // Estados do formulário
  const [email, setEmail] = useState("")
  const [senha, setSenha] = useState("")
  const [erro, setErro] = useState("")
  const [carregando, setCarregando] = useState(false)
  const [jaLogado, setJaLogado] = useState(false)

  useEffect(() => {
    // Mantido para compatibilidade; AppShell também aplica login-active
    document.body.classList.add("login-active")
    setJaLogado(!!getUsuario())
    return () => {
      document.body.classList.remove("login-active")
    }
  }, [])

  function handleLogout() {
    logout()
    setJaLogado(false)
    setEmail("")
    setSenha("")
    setErro("")
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault() // evita recarregar a página
    setErro("")
    setCarregando(true)

    try {
      const usuario = await login(email, senha)
      saveUsuario(usuario) // guarda dados do usuário logado
      router.push("/") // vai para a home
    } catch {
      setErro("E-mail ou senha incorretos.")
    } finally {
      setCarregando(false)
    }
  }

  // Se já estiver logado, mostra opção de sair ou ir para o início
  if (jaLogado) {
    return (
      <main>
        <div id="login-container">
          <div id="login-logged">
            <h2>Você já está conectado</h2>
            <p>Para acessar outra conta, você precisa sair da conta atual.</p>
            <div className="login-logged-buttons">
            <Button type="button" variant="outline"  onClick={handleLogout}>
                Sair
              </Button>
              <Button type="button" variant="primary" onClick={() => router.push("/")}>
                Voltar
              </Button>
              
            </div>

          </div>
        </div>
      </main>
    )
  }

  return (
    <main>
      <div id="login-container">
        <div className="login-img">
          <Image src="/logo.svg" alt="Logo" width={100} height={100} />
        </div>

        <form onSubmit={handleSubmit}>
          <div className="login-title">
            <h2>Olá, seja bem vindo (a)</h2>
            <p>Preencha os campos abaixo para acessar sua conta</p>
          </div>

          <Input
            label="E-mail"
            id="email"
            type="email"
            value={email}
            placeholder="exemplo@exemplo.com"
            icon={<BsPerson />}
            iconPosition="right"
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Input
            label="Senha"
            id="senha"
            type="password"
            value={senha}
            placeholder="********"
            icon={<BsPerson />}
            iconPosition="right"
            onChange={(e) => setSenha(e.target.value)}
            required
          />

          {erro && <p className="login-erro">{erro}</p>}

          <Button type="submit" variant="primary" disabled={carregando} fullWidth>
            {carregando ? "Entrando..." : "Entrar"}
          </Button>
        </form>
      </div>
    </main>
  )
}
