export class ErroDeCampo extends Error {
  readonly campo: string

  constructor(campo: string, mensagem: string) {
    super(mensagem)
    this.name = 'ErroDeCampo'
    this.campo = campo
  }
}
