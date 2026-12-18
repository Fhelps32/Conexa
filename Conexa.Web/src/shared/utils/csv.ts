type Celula = string | number

const INICIO_DE_FORMULA = /^[=+\-@\t\r]/

function celula(valor: Celula): string {
  let texto = String(valor)
  if (INICIO_DE_FORMULA.test(texto)) texto = `'${texto}`
  return `"${texto.replace(/"/g, '""')}"`
}

export function gerarCsv(linhas: Celula[][]): string {
  return '\uFEFF' + linhas.map((linha) => linha.map(celula).join(';')).join('\r\n')
}

export function baixarArquivo(nome: string, conteudo: string, tipo = 'text/csv;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }))
  const link = document.createElement('a')
  link.href = url
  link.download = nome
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
