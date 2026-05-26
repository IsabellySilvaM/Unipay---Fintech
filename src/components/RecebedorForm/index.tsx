"use client"

import { useState } from "react"
import Input from "@/components/Inputs"
import Select from "@/components/Select"
import Button from "@/components/Buttons"
import type { Recebedor, TipoRecebedor } from "@/types/recebedor"
import type { Usuario } from "@/types/usuario"
import { usuarioJaTemPf } from "@/utils/recebedor"
import "./style.css"

export interface RecebedorFormValues {
  tipoRecebedor: TipoRecebedor | ""
  nomeFantasia: string
  razaoSocial: string
  cnpj: string
}

export interface RecebedorFormProps {
  usuario: Usuario
  recebedoresExistentes: Recebedor[]
  valoresIniciais?: Partial<RecebedorFormValues>
  /** Em edição: id do recebedor atual (para liberar PF se for o próprio cadastro PF) */
  idRecebedorAtual?: number
  bloquearTrocaTipo?: boolean
  carregando?: boolean
  textoBotao: string
  onSubmit: (valores: RecebedorFormValues) => void
  onCancelar: () => void
}

/**
 * Formulário de recebedor PF/PJ.
 * Nome, e-mail e CPF vêm do usuário logado (back não duplica esses dados no recebedor).
 */
export default function RecebedorForm(props: RecebedorFormProps) {
  const [tipoRecebedor, setTipoRecebedor] = useState<TipoRecebedor | "">(
    props.valoresIniciais?.tipoRecebedor ?? ""
  )
  const [nomeFantasia, setNomeFantasia] = useState(
    props.valoresIniciais?.nomeFantasia ?? ""
  )
  const [razaoSocial, setRazaoSocial] = useState(
    props.valoresIniciais?.razaoSocial ?? ""
  )
  const [cnpj, setCnpj] = useState(props.valoresIniciais?.cnpj ?? "")
  const [erro, setErro] = useState("")

  const jaTemPf = usuarioJaTemPf(
    props.recebedoresExistentes.filter(
      (r) => r.id !== props.idRecebedorAtual
    )
  )

  const opcoesTipo = [
    { value: "PF", label: "Pessoa Física", disabled: jaTemPf },
    { value: "PJ", label: "Pessoa Jurídica" },
  ]

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErro("")

    if (!tipoRecebedor) {
      setErro("Selecione o tipo de pessoa.")
      return
    }

    if (tipoRecebedor === "PJ") {
      if (!nomeFantasia.trim() || !razaoSocial.trim() || !cnpj.trim()) {
        setErro("Preencha nome fantasia, razão social e CNPJ.")
        return
      }
    }

    props.onSubmit({
      tipoRecebedor,
      nomeFantasia,
      razaoSocial,
      cnpj,
    })
  }

  return (
    <form className="recebedor-form" onSubmit={handleSubmit}>
      <Select
        label="Tipo de pessoa"
        id="tipoRecebedor"
        value={tipoRecebedor}
        placeholder="Selecione"
        options={opcoesTipo}
        onChange={(e) => setTipoRecebedor(e.target.value as TipoRecebedor)}
        required
        disabled={props.bloquearTrocaTipo}
      />

      <Input
        label="Nome"
        id="nomeUsuario"
        type="text"
        value={props.usuario.nome}
        onChange={() => {}}
        readOnly
      />
      <Input
        label="E-mail"
        id="emailUsuario"
        type="email"
        value={props.usuario.email}
        onChange={() => {}}
        readOnly
      />
      <Input
        label="CPF"
        id="cpfUsuario"
        type="text"
        value={props.usuario.cpf}
        onChange={() => {}}
        readOnly
      />

      {tipoRecebedor === "PJ" && (
        <>
          <Input
            label="Nome fantasia"
            id="nomeFantasia"
            type="text"
            value={nomeFantasia}
            onChange={(e) => setNomeFantasia(e.target.value)}
            description="Nome comercial da empresa."
            required
          />
          <Input
            label="Razão social"
            id="razaoSocial"
            type="text"
            value={razaoSocial}
            onChange={(e) => setRazaoSocial(e.target.value)}
            required
          />
          <Input
            label="CNPJ"
            id="cnpj"
            type="text"
            value={cnpj}
            onChange={(e) => setCnpj(e.target.value)}
            required
          />
        </>
      )}

      {erro && <p className="recebedor-form-erro">{erro}</p>}

      <div className="recebedor-form-acoes">
        <Button type="button" variant="outline" onClick={props.onCancelar}>
          Cancelar
        </Button>
        <Button type="submit" variant="primary" disabled={props.carregando}>
          {props.carregando ? "Salvando..." : props.textoBotao}
        </Button>
      </div>
    </form>
  )
}
