"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { BsChevronLeft } from "react-icons/bs"
import PageLoading from "@/components/PageLoading"
import PageHeader from "@/components/PageHeader"
import Input from "@/components/Inputs"
import Select from "@/components/Select"
import Textarea from "@/components/Textarea"
import Button from "@/components/Buttons"
import Modal from "@/components/Modal"
import { useRequireAuth } from "@/hooks/useRequireAuth"
import { getUsuario } from "@/services/auth"
import { listarRecebedoresDoUsuario } from "@/services/recebedor"
import { criarCampanha } from "@/services/campanha"
import { listarChavesDoUsuario } from "@/services/chavePix"
import type { Campanha } from "@/types/campanha"
import type { ChavePix } from "@/types/chavePix"
import type { Recebedor, TipoRecebedor } from "@/types/recebedor"
import { labelTipoChavePix } from "@/utils/chavePix"
import {
  filtrarRecebedoresPorTipo,
  labelOpcaoRecebedor,
} from "@/utils/recebedor"
import "../../page.css"
import "./nova-campanha.css"

const CATEGORIAS = [
  { value: "SAUDE", label: "Saúde" },
  { value: "EDUCACAO", label: "Educação" },
  { value: "ASSISTENCIA", label: "Assistência social" },
  { value: "ANIMAIS", label: "Animais" },
  { value: "MEIO_AMBIENTE", label: "Meio ambiente" },
  { value: "OUTROS", label: "Outros" },
]

function dataMinimaHoje(): string {
  const hoje = new Date()
  const ano = hoje.getFullYear()
  const mes = String(hoje.getMonth() + 1).padStart(2, "0")
  const dia = String(hoje.getDate()).padStart(2, "0")
  return `${ano}-${mes}-${dia}`
}

/** Formulário em 2 etapas conforme fluxo RF03 + documentação back-end */
function FormularioCampanha({
  etapa,
  setEtapa,
  recebedores,
  todasChaves,
  nome,
  setNome,
  valorMeta,
  setValorMeta,
  dataInicio,
  setDataInicio,
  dataFim,
  setDataFim,
  nomeUsuario,
  tipoPessoa,
  setTipoPessoa,
  idRecebedor,
  setIdRecebedor,
  idChavePix,
  setIdChavePix,
  categoria,
  setCategoria,
  descricao,
  setDescricao,
  erroForm,
  setErroForm,
  carregandoEnvio,
  onSubmitEtapa2,
}: {
  etapa: 1 | 2
  setEtapa: (e: 1 | 2) => void
  recebedores: Recebedor[]
  todasChaves: ChavePix[]
  nome: string
  setNome: (v: string) => void
  valorMeta: string
  setValorMeta: (v: string) => void
  dataInicio: string
  setDataInicio: (v: string) => void
  dataFim: string
  setDataFim: (v: string) => void
  nomeUsuario: string
  tipoPessoa: TipoRecebedor | ""
  setTipoPessoa: (v: TipoRecebedor | "") => void
  idRecebedor: string
  setIdRecebedor: (v: string) => void
  idChavePix: string
  setIdChavePix: (v: string) => void
  categoria: string
  setCategoria: (v: string) => void
  descricao: string
  setDescricao: (v: string) => void
  erroForm: string
  setErroForm: (v: string) => void
  carregandoEnvio: boolean
  onSubmitEtapa2: (e: React.FormEvent) => void
}) {
  const router = useRouter()

  const recebedoresFiltrados = useMemo(
    () => filtrarRecebedoresPorTipo(recebedores, tipoPessoa),
    [recebedores, tipoPessoa]
  )

  const opcoesRecebedor = useMemo(
    () =>
      recebedoresFiltrados.map((r) => ({
        value: String(r.id),
        label: labelOpcaoRecebedor(r, nomeUsuario),
      })),
    [recebedoresFiltrados, nomeUsuario]
  )

  // Chaves do recebedor selecionado na etapa 2
  const chavesFiltradas = useMemo(() => {
    if (!idRecebedor) return []
    return todasChaves.filter((c) => c.idRecebedor === Number(idRecebedor))
  }, [todasChaves, idRecebedor])

  function validarEtapa1(): boolean {
    setErroForm("")

    if (!nome.trim()) {
      setErroForm("Informe o título da campanha.")
      return false
    }

    const valor = Number(valorMeta)
    if (!valorMeta.trim() || Number.isNaN(valor) || valor < 0.01) {
      setErroForm("Informe um valor de meta válido (mínimo R$ 0,01).")
      return false
    }

    if (!dataInicio || !dataFim) {
      setErroForm("Informe as datas de início e término.")
      return false
    }

    if (dataInicio > dataFim) {
      setErroForm("A data de início não pode ser posterior à data de término.")
      return false
    }

    return true
  }

  function handleContinuarEtapa1(e: React.FormEvent) {
    e.preventDefault()
    if (!validarEtapa1()) return
    setEtapa(2)
  }

  function handleTipoPessoaChange(tipo: TipoRecebedor | "") {
    setTipoPessoa(tipo)
    setIdRecebedor("")
    setIdChavePix("")

    if (!tipo) return

    const lista = filtrarRecebedoresPorTipo(recebedores, tipo)
    if (lista.length === 1) {
      setIdRecebedor(String(lista[0].id))
    }
  }

  function handleRecebedorChange(id: string) {
    setIdRecebedor(id)
    setIdChavePix("")
  }

  return (
    <div className="nova-campanha-card">
      <div className="form-card-header">
        {etapa === 2 && (
          <button
            type="button"
            className="nova-campanha-voltar"
            aria-label="Voltar para etapa anterior"
            onClick={() => setEtapa(1)}
          >
            <BsChevronLeft />
          </button>
        )}
        <h2 className="nova-campanha-titulo">Preencha os campos abaixo</h2>
      </div>
      <p className="nova-campanha-etapa">Etapa {etapa} de 2</p>
      <hr className="nova-campanha-divisor" />

      {etapa === 1 ? (
        <form className="nova-campanha-form" onSubmit={handleContinuarEtapa1}>
          <Input
            label="Título da campanha"
            id="nome"
            type="text"
            value={nome}
            maxLength={40}
            placeholder="Ex: Ajude a Maria a realizar um sonho"
            onChange={(e) => setNome(e.target.value.slice(0, 40))}
            required
          />

          <Input
            label="Valor da meta (R$)"
            id="valorMeta"
            type="number"
            inputMode="decimal"
            min={0.01}
            step={0.01}
            value={valorMeta}
            description="Valor total que deseja arrecadar."
            placeholder="Ex: 1000"
            onChange={(e) => setValorMeta(e.target.value)}
            required
          />

          <div className="nova-campanha-datas">
            <Input
              label="Data de início"
              id="dataInicio"
              type="date"
              value={dataInicio}
              min={dataMinimaHoje()}
              onChange={(e) => setDataInicio(e.target.value)}
              required
            />
            <Input
              label="Data de término"
              id="dataFim"
              type="date"
              value={dataFim}
              min={dataInicio || dataMinimaHoje()}
              onChange={(e) => setDataFim(e.target.value)}
              required
            />
          </div>

          {erroForm && <p className="nova-campanha-erro">{erroForm}</p>}

          <div className="nova-campanha-acoes">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/campanhas")}
            >
              Cancelar
            </Button>
            <Button type="submit" variant="primary">
              Continuar
            </Button>
          </div>
        </form>
      ) : (
        <form className="nova-campanha-form" onSubmit={onSubmitEtapa2}>
          <Select
            label="Tipo de pessoa"
            id="tipoPessoa"
            value={tipoPessoa}
            placeholder="Selecione"
            description="Filtra as chaves Pix disponíveis para este tipo de recebedor."
            options={[
              { value: "PF", label: "Pessoa Física" },
              { value: "PJ", label: "Pessoa Jurídica" },
            ]}
            onChange={(e) =>
              handleTipoPessoaChange(e.target.value as TipoRecebedor)
            }
            required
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
                  ? "Cadastro de pessoa física (apenas um permitido)."
                  : "Escolha qual pessoa jurídica receberá as doações."
            }
            options={opcoesRecebedor}
            onChange={(e) => handleRecebedorChange(e.target.value)}
            required
            disabled={!tipoPessoa || opcoesRecebedor.length === 0}
          />

          <Select
            label="Chave Pix"
            id="chavePix"
            value={idChavePix}
            placeholder={
              !idRecebedor
                ? "Selecione o recebedor primeiro"
                : chavesFiltradas.length === 0
                  ? "Nenhuma chave para este recebedor"
                  : "Selecione a chave"
            }
            description={
              idRecebedor
                ? "Chaves Pix cadastradas para o recebedor selecionado."
                : "Disponível após escolher o recebedor."
            }
            options={chavesFiltradas.map((chave) => ({
              value: String(chave.id),
              label: `${labelTipoChavePix(chave.tipoChavePix)} — ${chave.chaveValor}`,
            }))}
            onChange={(e) => setIdChavePix(e.target.value)}
            required
            disabled={!idRecebedor || chavesFiltradas.length === 0}
          />

          <Select
            label="Categoria da campanha"
            id="categoria"
            value={categoria}
            description="Organização visual (não enviada à API atual)."
            placeholder="Selecione"
            options={CATEGORIAS}
            onChange={(e) => setCategoria(e.target.value)}
            required
          />

          <Textarea
            label="Descrição (opcional)"
            id="descricao"
            value={descricao}
            maxLength={50}
            description="Resumo da campanha (máx. 50 caracteres)."
            placeholder="Ex: Campanha para ajudar famílias carentes."
            onChange={(e) => setDescricao(e.target.value)}
          />

          {erroForm && <p className="nova-campanha-erro">{erroForm}</p>}

          <div className="nova-campanha-acoes">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/campanhas")}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={carregandoEnvio}
            >
              {carregandoEnvio ? "Criando..." : "Criar campanha"}
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}

export default function NovaCampanhaPage() {
  const router = useRouter()
  const pronto = useRequireAuth()

  const [carregandoDados, setCarregandoDados] = useState(true)
  const [recebedores, setRecebedores] = useState<Recebedor[]>([])
  const [todasChaves, setTodasChaves] = useState<ChavePix[]>([])
  const [erroCarregamento, setErroCarregamento] = useState("")

  const [etapa, setEtapa] = useState<1 | 2>(1)
  const [nome, setNome] = useState("")
  const [valorMeta, setValorMeta] = useState("")
  const [dataInicio, setDataInicio] = useState(dataMinimaHoje())
  const [dataFim, setDataFim] = useState("")
  const [tipoPessoa, setTipoPessoa] = useState<TipoRecebedor | "">("")
  const [idRecebedor, setIdRecebedor] = useState("")
  const [idChavePix, setIdChavePix] = useState("")
  const [categoria, setCategoria] = useState("")
  const [descricao, setDescricao] = useState("")
  const [erroForm, setErroForm] = useState("")
  const [carregandoEnvio, setCarregandoEnvio] = useState(false)
  const [modalSucessoAberta, setModalSucessoAberta] = useState(false)
  const [campanhaCriada, setCampanhaCriada] = useState<Campanha | null>(null)

  useEffect(() => {
    if (!pronto) return

    async function carregar() {
      const usuario = getUsuario()
      if (!usuario) return

      setCarregandoDados(true)
      setErroCarregamento("")

      try {
        const [listaRec, listaChaves] = await Promise.all([
          listarRecebedoresDoUsuario(usuario.id),
          listarChavesDoUsuario(usuario.id),
        ])
        setRecebedores(listaRec)
        setTodasChaves(listaChaves)
      } catch {
        setErroCarregamento("Não foi possível carregar seus dados.")
      } finally {
        setCarregandoDados(false)
      }
    }

    carregar()
  }, [pronto])

  async function handleSubmitEtapa2(e: React.FormEvent) {
    e.preventDefault()
    setErroForm("")

    if (!tipoPessoa || !idRecebedor || !idChavePix) {
      setErroForm("Selecione o tipo de pessoa, o recebedor e a chave Pix.")
      return
    }

    if (!categoria) {
      setErroForm("Selecione uma categoria.")
      return
    }

    const chave = todasChaves.find((c) => c.id === Number(idChavePix))
    if (!chave) {
      setErroForm("Chave Pix inválida.")
      return
    }

    setCarregandoEnvio(true)

    try {
      const campanha = await criarCampanha({
        idRecebedor: chave.idRecebedor,
        idChavePix: chave.id,
        nome: nome.trim(),
        descricao: descricao.trim() || undefined,
        valorMeta: Number(valorMeta),
        dataInicio,
        dataFim,
      })
      setCampanhaCriada(campanha)
      setModalSucessoAberta(true)
    } catch (erro) {
      setErroForm(
        erro instanceof Error
          ? erro.message
          : "Não foi possível criar a campanha."
      )
    } finally {
      setCarregandoEnvio(false)
    }
  }

  if (!pronto || carregandoDados) {
    return <PageLoading />
  }

  if (erroCarregamento) {
    return (
      <main className="module-page">
        <p className="nova-campanha-erro">{erroCarregamento}</p>
      </main>
    )
  }

  if (recebedores.length === 0) {
    return (
      <main className="module-page">
        <div className="nova-campanha-bloqueio">
          <h2>Cadastro de recebedor necessário</h2>
          <p>Cadastre um recebedor antes de criar uma campanha.</p>
          <Button type="button" variant="primary" onClick={() => router.push("/recebedor")}>
            Ir para Recebedor
          </Button>
        </div>
      </main>
    )
  }

  if (todasChaves.length === 0) {
    return (
      <main className="module-page">
        <div className="nova-campanha-bloqueio">
          <h2>Chave Pix necessária</h2>
          <p>Cadastre ao menos uma chave Pix antes de criar a campanha.</p>
          <Button type="button" variant="primary" onClick={() => router.push("/chave-pix")}>
            Ir para Chave Pix
          </Button>
        </div>
      </main>
    )
  }

  return (
    <main className="form-page nova-campanha-page">
      <div className="form-page-inner form-page-inner--campanha">
        <PageHeader
          titulo="Criar campanha"
          descricao="Preencha as informações para criar sua campanha e comece a receber doações."
        />


        <FormularioCampanha
            etapa={etapa}
            setEtapa={setEtapa}
            recebedores={recebedores}
            todasChaves={todasChaves}
            nomeUsuario={getUsuario()?.nome ?? ""}
            nome={nome}
            setNome={setNome}
            valorMeta={valorMeta}
            setValorMeta={setValorMeta}
            dataInicio={dataInicio}
            setDataInicio={setDataInicio}
            dataFim={dataFim}
            setDataFim={setDataFim}
            tipoPessoa={tipoPessoa}
            setTipoPessoa={setTipoPessoa}
            idRecebedor={idRecebedor}
            setIdRecebedor={setIdRecebedor}
            idChavePix={idChavePix}
            setIdChavePix={setIdChavePix}
            categoria={categoria}
            setCategoria={setCategoria}
            descricao={descricao}
            setDescricao={setDescricao}
            erroForm={erroForm}
            setErroForm={setErroForm}
            carregandoEnvio={carregandoEnvio}
            onSubmitEtapa2={handleSubmitEtapa2}
        />
      </div>

      <Modal
        aberto={modalSucessoAberta}
        titulo="Campanha criada!"
        onFechar={() => setModalSucessoAberta(false)}
      >
        <p className="modal-texto">Sua campanha foi criada com sucesso.</p>
        <div className="modal-acoes">
          <Button
            type="button"
            variant="outline"
            fullWidth
            onClick={() => router.push("/campanhas")}
          >
            Minhas campanhas
          </Button>
          <Button
            type="button"
            variant="primary"
            fullWidth
            onClick={() => {
              if (campanhaCriada) router.push(`/campanhas/${campanhaCriada.id}`)
            }}
          >
            Ver campanha
          </Button>
        </div>
      </Modal>
    </main>
  )
}
