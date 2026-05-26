"use client"

import { useMemo, useState } from "react"
import Select from "@/components/Select"
import Input from "@/components/Inputs"
import Button from "@/components/Buttons"
import type { TipoChavePix } from "@/types/chavePix"
import type { Recebedor, TipoRecebedor } from "@/types/recebedor"
import { labelTipoChavePix } from "@/utils/chavePix"
import {
  filtrarRecebedoresPorTipo,
  labelOpcaoRecebedor,
} from "@/utils/recebedor"
import "./style.css"

const TIPOS_CHAVE: { value: TipoChavePix; label: string }[] = [
  { value: "CPF", label: "CPF" },
  { value: "CNPJ", label: "CNPJ" },
  { value: "EMAIL", label: "E-mail" },
  { value: "TELEFONE", label: "Telefone" },
  { value: "ALEATORIA", label: "Chave aleatória" },
]

export interface ChavePixFormValues {
  tipoPessoa: TipoRecebedor | ""
  idRecebedor: string
  tipoChavePix: TipoChavePix | ""
  chaveValor: string
}

export interface ChavePixFormProps {
  recebedores: Recebedor[]
  /** Nome do usuário logado (rótulo do recebedor PF no select) */
  nomeUsuario: string
  valoresIniciais?: Partial<ChavePixFormValues>
  /** Em edição: recebedor fixo */
  idRecebedorFixo?: number
  carregando?: boolean
  textoBotao: string
  onSubmit: (valores: ChavePixFormValues) => void
  onCancelar: () => void
}

/**
 * Formulário de chave Pix — POST/PUT /chaves-pix.
 * O tipo de pessoa filtra quais recebedores podem ser vinculados.
 */
export default function ChavePixForm(props: ChavePixFormProps) {
  const [tipoPessoa, setTipoPessoa] = useState<TipoRecebedor | "">(
    props.valoresIniciais?.tipoPessoa ?? ""
  )
  const [idRecebedor, setIdRecebedor] = useState(
    props.valoresIniciais?.idRecebedor ??
    (props.idRecebedorFixo ? String(props.idRecebedorFixo) : "")
  )
  const [tipoChavePix, setTipoChavePix] = useState<TipoChavePix | "">(
    props.valoresIniciais?.tipoChavePix ?? ""
  )
  const [chaveValor, setChaveValor] = useState(
    props.valoresIniciais?.chaveValor ?? ""
  )
  const [erro, setErro] = useState("")

  const recebedoresFiltrados = useMemo(
    () => filtrarRecebedoresPorTipo(props.recebedores, tipoPessoa),
    [props.recebedores, tipoPessoa]
  )

  const opcoesRecebedor = recebedoresFiltrados.map((r) => ({
    value: String(r.id),
    label: labelOpcaoRecebedor(r, props.nomeUsuario),
  }))

  function handleTipoPessoaChange(tipo: TipoRecebedor | "") {
    setTipoPessoa(tipo)
    if (props.idRecebedorFixo) return

    if (!tipo) {
      setIdRecebedor("")
      return
    }

    const lista = filtrarRecebedoresPorTipo(props.recebedores, tipo)
    // PF: no máximo 1 cadastro — pré-seleciona quando há única opção
    if (lista.length === 1) {
      setIdRecebedor(String(lista[0].id))
    } else {
      setIdRecebedor("")
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErro("")

    if (!tipoPessoa || !idRecebedor || !tipoChavePix || !chaveValor.trim()) {
      setErro("Preencha todos os campos obrigatórios.")
      return
    }

    props.onSubmit({
      tipoPessoa,
      idRecebedor,
      tipoChavePix,
      chaveValor: chaveValor.trim(),
    })
  }

  return (
    <form className="chave-pix-form" onSubmit={handleSubmit}>
      <Select
        label="Tipo de pessoa"
        id="tipoPessoa"
        value={tipoPessoa}
        placeholder="Selecione"
        description="Define quais recebedores podem receber esta chave."
        options={[
          { value: "PF", label: "Pessoa Física" },
          { value: "PJ", label: "Pessoa Jurídica" },
        ]}
        onChange={(e) => handleTipoPessoaChange(e.target.value as TipoRecebedor)}
        required
        disabled={Boolean(props.idRecebedorFixo)}
      />

      <Select
        label="Recebedor"
        id="idRecebedor"
        value={idRecebedor}
        placeholder={
          !tipoPessoa
            ? "Selecione o tipo de pessoa primeiro"
            : opcoesRecebedor.length === 0
              ? "Nenhum recebedor para este tipo"
              : "Selecione o recebedor"
        }
        description={
          !tipoPessoa
            ? "Disponível após escolher Pessoa Física ou Jurídica."
            : tipoPessoa === "PF"
              ? "Cadastro de pessoa física do usuário (apenas um permitido)."
              : "Cadastros de pessoa jurídica vinculados à sua conta."
        }
        options={opcoesRecebedor}
        onChange={(e) => setIdRecebedor(e.target.value)}
        required
        disabled={
          !tipoPessoa ||
          Boolean(props.idRecebedorFixo) ||
          opcoesRecebedor.length === 0
        }
      />

      <Select
        label="Tipo de chave"
        id="tipoChavePix"
        value={tipoChavePix}
        placeholder="Selecione"
        options={TIPOS_CHAVE}
        onChange={(e) => setTipoChavePix(e.target.value as TipoChavePix)}
        required
      />

      <Input
        label="Valor da chave"
        id="chaveValor"
        type="text"
        value={chaveValor}
        onChange={(e) => setChaveValor(e.target.value)}
        placeholder="Digite o valor da chave Pix"
        required
      />

      {erro && <p className="chave-pix-form-erro">{erro}</p>}

      <div className="chave-pix-form-acoes">
        <Button type="submit" variant="primary" disabled={props.carregando}>
          {props.carregando ? "Salvando..." : props.textoBotao}
        </Button>
        <Button type="button" variant="outline" onClick={props.onCancelar}>
          Cancelar
        </Button>

      </div>
    </form>
  )
}
