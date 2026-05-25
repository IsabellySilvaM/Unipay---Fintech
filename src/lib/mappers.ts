import type { CampanhaApi, ChavePixApi, RecebedorApi, UsuarioApi } from "@/types/api"
import type { Campanha } from "@/types/campanha"
import type { ChavePix } from "@/types/chavePix"
import type { Recebedor } from "@/types/recebedor"
import type { Usuario } from "@/types/usuario"

export function mapUsuario(api: UsuarioApi): Usuario {
  return {
    id: api.id,
    nome: api.nome,
    email: api.email,
    cpf: api.cpf,
    dataCadastro: api.dataCadastro,
  }
}

export function mapRecebedor(api: RecebedorApi): Recebedor {
  return {
    id: api.id,
    idUsuario: api.usuario.id,
    tipoRecebedor: api.tipoRecebedor,
    nomeFantasia: api.nomeFantasia,
    razaoSocial: api.razaoSocial,
    cnpj: api.cnpj,
  }
}

export function mapChavePix(api: ChavePixApi): ChavePix {
  return {
    id: api.id,
    idRecebedor: api.recebedor.id,
    tipoChavePix: api.tipoChavePix,
    chaveValor: api.chaveValor,
  }
}

export function mapCampanha(api: CampanhaApi): Campanha {
  return {
    id: api.id,
    idRecebedor: api.recebedor.id,
    idChavePix: api.chavePix.id,
    nome: api.nome,
    descricao: api.descricao ?? undefined,
    valorMeta: api.valorMeta,
    valorArrecadado: api.valorArrecadado,
    dataInicio: api.dataInicio,
    dataFim: api.dataFim,
    capaUrl: api.capaUrl ?? undefined,
    status: api.status,
  }
}
