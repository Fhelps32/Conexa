import type { StatusEnvio } from './enums'

export interface Disparo {
  idDisparo: number
  idFormulario: number
  nome: string
  dataDisparo: string
  dataLimite: string
}

export interface EnvioFormulario {
  idEnvioFormulario: number
  idDisparo: number
  idFormulario: number
  idPessoa: number
  codigo: string
  status: StatusEnvio
  dataEnvio?: string
  dataExpiracao: string
  dataResposta?: string
}

export interface Resposta {
  idResposta: number
  idEnvioFormulario: number
  idPergunta: number
  idOpcao?: number
  valorNumero?: number
  valorBooleano?: boolean
  valorTexto?: string
}