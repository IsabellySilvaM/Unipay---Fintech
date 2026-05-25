"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { BsChevronLeft } from "react-icons/bs"
import PageLoading from "@/components/PageLoading"
import Input from "@/components/Inputs"
import Select from "@/components/Select"
import Textarea from "@/components/Textarea"
import Button from "@/components/Buttons"
import Modal from "@/components/Modal"
import { useRequireAuth } from "@/hooks/useRequireAuth"
import { getUsuario } from "@/services/auth"
import { listarRecebedoresDoUsuario } from "@/services/recebedor"
import { criarCampanha } from "@/services/campanha"
import { listarChavesDoRecebedor } from "@/services/chavePix"
import type { Campanha } from "@/types/campanha"
import type { ChavePix } from "@/types/chavePix"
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

const TITULO_FORM =
  "Preencha os campos abaixo"

function dataMinimaHoje(): string {
  const hoje = new Date()
  const ano = hoje.getFullYear()
  const mes = String(hoje.getMonth() + 1).padStart(2, "0")
  const dia = String(hoje.getDate()).padStart(2, "0")
  return `${ano}-${mes}-${dia}`
}

function parseValorMeta(valor: string): number {
  return Number(valor)
}

function comprimirImagem(arquivo: File, larguraMaxima = 800): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(arquivo)
    const imagem = new Image()

    imagem.onload = () => {
      URL.revokeObjectURL(url)
      const escala = Math.min(1, larguraMaxima / imagem.width)
      const canvas = document.createElement("canvas")
      canvas.width = Math.round(imagem.width * escala)
      canvas.height = Math.round(imagem.height * escala)
      const contexto = canvas.getContext("2d")
      if (!contexto) {
        reject(new Error("Erro ao processar a imagem"))
        return
      }
      contexto.drawImage(imagem, 0, 0, canvas.width, canvas.height)
      resolve(canvas.toDataURL("image/jpeg", 0.75))
    }

    imagem.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error("Erro ao ler a imagem"))
    }

    imagem.src = url
  })
}

function FormularioCampanha({
  etapa,
  setEtapa,
  chavesPix,
  nome,
  setNome,
  valorMeta,
  setValorMeta,
  idChavePix,
  setIdChavePix,
  dataFim,
  setDataFim,
  categoria,
  setCategoria,
  capaPreview,
  setCapaPreview,
  capaUrl,
  setCapaUrl,
  descricao,
  setDescricao,
  erroForm,
  setErroForm,
  carregandoEnvio,
  onSubmitEtapa2,
}: {
  etapa: 1 | 2
  setEtapa: (e: 1 | 2) => void
  chavesPix: ChavePix[]
  nome: string
  setNome: (v: string) => void
  valorMeta: string
  setValorMeta: (v: string) => void
  idChavePix: string
  setIdChavePix: (v: string) => void
  dataFim: string
  setDataFim: (v: string) => void
  categoria: string
  setCategoria: (v: string) => void
  capaPreview: string | null
  setCapaPreview: (v: string | null) => void
  capaUrl: string
  setCapaUrl: (v: string) => void
  descricao: string
  setDescricao: (v: string) => void
  erroForm: string
  setErroForm: (v: string) => void
  carregandoEnvio: boolean
  onSubmitEtapa2: (e: React.FormEvent) => void
}) {
  const router = useRouter()
  const inputCapaRef = useRef<HTMLInputElement>(null)

  async function handleImagem(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0]
    if (!arquivo) return

    if (!arquivo.type.startsWith("image/")) {
      setErroForm("Selecione um arquivo de imagem válido.")
      return
    }

    setErroForm("")
    const preview = URL.createObjectURL(arquivo)
    setCapaPreview(preview)

    try {
      const dataUrl = await comprimirImagem(arquivo)
      setCapaUrl(dataUrl)
    } catch {
      setErroForm("Não foi possível carregar a imagem.")
    }
  }

  function handleRemoverCapa() {
    if (capaPreview) {
      URL.revokeObjectURL(capaPreview)
    }
    setCapaPreview(null)
    setCapaUrl("")
    if (inputCapaRef.current) {
      inputCapaRef.current.value = ""
    }
  }

  function validarEtapa1(): boolean {
    setErroForm("")

    if (!nome.trim()) {
      setErroForm("Informe o nome da campanha.")
      return false
    }

    const valor = parseValorMeta(valorMeta)
    if (!valorMeta.trim() || Number.isNaN(valor) || valor <= 0) {
      setErroForm("Informe um valor de meta válido.")
      return false
    }

    if (!idChavePix) {
      setErroForm("Selecione uma chave Pix de recebimento.")
      return false
    }

    if (!dataFim) {
      setErroForm("Informe a data de término da campanha.")
      return false
    }

    if (dataFim < dataMinimaHoje()) {
      setErroForm("A data de término deve ser hoje ou uma data futura.")
      return false
    }

    return true
  }

  function handleContinuarEtapa1(e: React.FormEvent) {
    e.preventDefault()
    if (!validarEtapa1()) return
    setEtapa(2)
  }

  return (
    <div className="nova-campanha-container">
      <div className="nova-campanha-card">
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

        <h2 className="nova-campanha-titulo">{TITULO_FORM}</h2>
        <hr className="nova-campanha-divisor" />

        {etapa === 1 ? (
          <form className="nova-campanha-form" onSubmit={handleContinuarEtapa1}>
            <Input
              label="Nome da campanha"
              id="nome"
              type="text"
              value={nome}
              placeholder="Ex: Ajudar obra hospitalar"
              onChange={(e) => setNome(e.target.value)}
              required
            />

            <Input
              label="Valor da meta"
              id="valorMeta"
              type="number"
              inputMode="decimal"
              min={0.01}
              step={0.01}
              value={valorMeta}
              placeholder="Ex: 1000"
              onChange={(e) => setValorMeta(e.target.value)}
              required
            />

            <Select
              label="Chave pix de recebimento"
              id="chavePix"
              value={idChavePix}
              placeholder="Selecione"
              options={chavesPix.map((chave) => ({
                value: String(chave.id),
                label: chave.chaveValor,
              }))}
              onChange={(e) => setIdChavePix(e.target.value)}
              required
            />

            <Input
              label="Data termino da campanha"
              id="dataFim"
              type="date"
              value={dataFim}
              min={dataMinimaHoje()}
              onChange={(e) => setDataFim(e.target.value)}
              required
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
              <Button type="submit" variant="primary">
                Continuar
              </Button>
            </div>
          </form>
        ) : (
          <form className="nova-campanha-form" onSubmit={onSubmitEtapa2}>
            <Select
              label="Categoria"
              id="categoria"
              value={categoria}
              placeholder="Selecione"
              options={CATEGORIAS}
              onChange={(e) => setCategoria(e.target.value)}
              required
            />

            <div className="nova-campanha-upload">
              <span className="nova-campanha-upload-label">
                Imagem da campanha
              </span>
              {capaPreview ? (
                <button
                  type="button"
                  className="nova-campanha-upload-area tem-imagem"
                  onClick={handleRemoverCapa}
                  aria-label="Remover capa"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={capaPreview}
                    alt="Pré-visualização da capa"
                    className="nova-campanha-upload-preview"
                  />
                  <span className="nova-campanha-upload-remover">Remover capa</span>
                </button>
              ) : (
                <label className="nova-campanha-upload-area">
                  <input
                    ref={inputCapaRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImagem}
                    aria-label="Importar imagem da campanha"
                  />
                  <span className="nova-campanha-upload-placeholder">
                    Importe uma imagem
                  </span>
                </label>
              )}
            </div>

            <Input
              label="URL da capa (opcional, para API real)"
              id="capaUrlLink"
              type="url"
              value={capaUrl.startsWith("data:") ? "" : capaUrl}
              placeholder="https://exemplo.com/imagem.jpg"
              onChange={(e) => {
                const valor = e.target.value
                if (capaPreview?.startsWith("blob:")) {
                  URL.revokeObjectURL(capaPreview)
                }
                setCapaUrl(valor)
                setCapaPreview(valor.trim() ? valor.trim() : null)
              }}
            />
            <p className="nova-campanha-ajuda">
              No modo de teste, use o upload acima. Com o back-end ligado, você
              também pode informar um link público de imagem.
            </p>

            <Textarea
              label="Descrição da campanha (opcional)"
              id="descricao"
              value={descricao}
              maxLength={50}
              placeholder="Ex: Campanha destina a ajuda pessoas carentes."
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
                {carregandoEnvio ? "Criando..." : "Criar"}
              </Button>
            </div>
          </form>
        )}

      </div>
    </div>
  )
}

export default function NovaCampanhaPage() {
  const router = useRouter()
  const pronto = useRequireAuth()

  const [carregandoDados, setCarregandoDados] = useState(true)
  const [cadastroRecebedor, setCadastroRecebedor] = useState(false)
  const [idRecebedor, setIdRecebedor] = useState<number | null>(null)
  const [chavesPix, setChavesPix] = useState<ChavePix[]>([])
  const [erroCarregamento, setErroCarregamento] = useState("")

  const [etapa, setEtapa] = useState<1 | 2>(1)
  const [nome, setNome] = useState("")
  const [valorMeta, setValorMeta] = useState("")
  const [idChavePix, setIdChavePix] = useState("")
  const [dataFim, setDataFim] = useState("")
  const [categoria, setCategoria] = useState("")
  const [capaPreview, setCapaPreview] = useState<string | null>(null)
  const [capaUrl, setCapaUrl] = useState("")
  const [descricao, setDescricao] = useState("")
  const [erroForm, setErroForm] = useState("")
  const [carregandoEnvio, setCarregandoEnvio] = useState(false)
  const [modalSucessoAberta, setModalSucessoAberta] = useState(false)
  const [campanhaCriada, setCampanhaCriada] = useState<Campanha | null>(null)

  useEffect(() => {
    if (!pronto) return

    async function carregar() {
      const usuarioLocal = getUsuario()
      if (!usuarioLocal) return

      setCarregandoDados(true)
      setErroCarregamento("")

      try {
        const recebedores = await listarRecebedoresDoUsuario(usuarioLocal.id)
        const temRecebedor = recebedores.length > 0

        setCadastroRecebedor(temRecebedor)

        if (!temRecebedor) return

        const primeiroRecebedor = recebedores[0]
        if (primeiroRecebedor) {
          setIdRecebedor(primeiroRecebedor.id)
          const chaves = await listarChavesDoRecebedor(primeiroRecebedor.id)
          setChavesPix(chaves)
        }
      } catch {
        setErroCarregamento(
          "Não foi possível carregar seus dados. Tente novamente."
        )
      } finally {
        setCarregandoDados(false)
      }
    }

    carregar()
  }, [pronto])

  async function handleSubmitEtapa2(e: React.FormEvent) {
    e.preventDefault()
    setErroForm("")

    if (!categoria) {
      setErroForm("Selecione uma categoria.")
      return
    }

    if (!idRecebedor) {
      setErroForm("Recebedor não encontrado.")
      return
    }

    setCarregandoEnvio(true)

    try {
      const campanha = await criarCampanha({
        idRecebedor,
        idChavePix: Number(idChavePix),
        nome: nome.trim(),
        descricao: descricao.trim() || undefined,
        valorMeta: parseValorMeta(valorMeta),
        dataInicio: dataMinimaHoje(),
        dataFim,
        capaUrl: capaUrl.trim() || undefined,
      })
      setCampanhaCriada(campanha)
      setModalSucessoAberta(true)
    } catch (erro) {
      const mensagem =
        erro instanceof Error
          ? erro.message
          : "Não foi possível criar a campanha. Tente novamente."
      setErroForm(mensagem)
    } finally {
      setCarregandoEnvio(false)
    }
  }

  if (!pronto || carregandoDados) {
    return <PageLoading />
  }

  if (erroCarregamento) {
    return (
      <main className="page-content">
        <p className="nova-campanha-erro">{erroCarregamento}</p>
      </main>
    )
  }

  if (!cadastroRecebedor) {
    return (
      <main className="page-content">
        <div className="nova-campanha-bloqueio">
          <h2>Cadastro de recebedor necessário</h2>
          <p>
            Para criar uma campanha, você precisa concluir o cadastro em
            &quot;Seja recebedor&quot; e cadastrar ao menos uma chave Pix para
            recebimento.
          </p>
          <Button
            type="button"
            variant="primary"
            onClick={() => router.push("/recebedor")}
          >
            Ir para Seja recebedor
          </Button>
        </div>
      </main>
    )
  }

  if (chavesPix.length === 0 || !idRecebedor) {
    return (
      <main className="page-content">
        <div className="nova-campanha-bloqueio">
          <h2>Chave Pix necessária</h2>
          <p>
            Cadastre pelo menos uma chave Pix na área de recebimento antes de
            criar sua campanha.
          </p>
          <Button
            type="button"
            variant="primary"
            onClick={() => router.push("/recebedor")}
          >
            Cadastrar chave Pix
          </Button>
        </div>
      </main>
    )
  }

  return (
    <main className="nova-campanha-page">

      <div className="nova-campanha-header">
        <h1>Criar campanha</h1>
        <p> Transforme sua ideia em uma campanha e comece a receber apoio em poucos minutos.</p>
      </div>


      <FormularioCampanha
        etapa={etapa}
        setEtapa={setEtapa}
        chavesPix={chavesPix}
        nome={nome}
        setNome={setNome}
        valorMeta={valorMeta}
        setValorMeta={setValorMeta}
        idChavePix={idChavePix}
        setIdChavePix={setIdChavePix}
        dataFim={dataFim}
        setDataFim={setDataFim}
        categoria={categoria}
        setCategoria={setCategoria}
        capaPreview={capaPreview}
        setCapaPreview={setCapaPreview}
        capaUrl={capaUrl}
        setCapaUrl={setCapaUrl}
        descricao={descricao}
        setDescricao={setDescricao}
        erroForm={erroForm}
        setErroForm={setErroForm}
        carregandoEnvio={carregandoEnvio}
        onSubmitEtapa2={handleSubmitEtapa2}
      />

      <Modal
        aberto={modalSucessoAberta}
        titulo="Campanha criada!"
        onFechar={() => setModalSucessoAberta(false)}
      >
        <p className="modal-texto">
          Sua campanha foi criada com sucesso.
        </p>
        <div className="modal-acoes">

          <Button
            type="button"
            variant="outline"
            fullWidth
            onClick={() => router.push("/")}
          >
            Voltar
          </Button>
          <Button
            type="button"
            variant="primary"
            fullWidth
            onClick={() => {
              if (campanhaCriada) {
                router.push(`/campanhas/${campanhaCriada.id}`)
              }
            }}
          >
            Ver campanha
          </Button>
        </div>
      </Modal>
    </main>
  )
}
