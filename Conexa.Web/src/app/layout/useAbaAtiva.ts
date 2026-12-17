import { useLocation } from 'react-router'
import { secaoDoCaminho, secoes } from '../navegacao'

const TOTAL_CORES = 8

export function corDaDivisoria(n: number): string {
  return `var(--color-div-${(((n % TOTAL_CORES) + TOTAL_CORES) % TOTAL_CORES) + 1})`
}

function primeiraCorDaSecao(indiceSecao: number) {
  return indiceSecao * 2 + 5
}

export function corDaSecao(indiceSecao: number): string {
  return corDaDivisoria(primeiraCorDaSecao(indiceSecao))
}

export function corDaAba(indiceSecao: number, indiceAba: number): string {
  return corDaDivisoria(primeiraCorDaSecao(indiceSecao) + indiceAba)
}

export function useAbaAtiva() {
  const { pathname } = useLocation()
  const secao = secaoDoCaminho(pathname)
  const indiceSecao = secao ? secoes.indexOf(secao) : 0
  const indiceAba = secao?.abas.findIndex((aba) => pathname.startsWith(aba.caminho)) ?? -1
  const aba = indiceAba >= 0 ? secao?.abas[indiceAba] : undefined

  return { pathname, secao, indiceSecao, aba, cor: corDaAba(indiceSecao, Math.max(indiceAba, 0)) }
}
