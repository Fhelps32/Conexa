import type { CSSProperties } from 'react'
import { NavLink } from 'react-router'
import { corDaAba, corDaDivisoria, useAbaAtiva } from './useAbaAtiva'
import estilos from './PastaLayout.module.css'

const DIVISORIAS_ATRAS = 7

export function AbasDaPasta() {
  const { secao, indiceSecao, aba: abaAberta } = useAbaAtiva()
  if (!secao) return null

  const deTras = secao.abas.filter((aba) => aba !== abaAberta)
  const enfeites = DIVISORIAS_ATRAS - deTras.length

  return (
    <nav
      className={estilos.organizadora}
      aria-label={`Divisórias de ${secao.titulo}`}
      style={{ '--abas-reais': secao.abas.length } as CSSProperties}
    >
      {Array.from({ length: enfeites }, (_, i) => (
        <div
          key={`enfeite-${i}`}
          aria-hidden="true"
          className={estilos.divisoria}
          style={
            {
              '--fundo': deTras.length + 1 + i,
              '--cor': corDaDivisoria(indiceSecao * 2 + secao.abas.length + 5 + i),
            } as CSSProperties
          }
        >
          <span className={estilos.abaEnfeite} style={{ '--posicao': i } as CSSProperties} />
        </div>
      ))}

      {secao.abas.map((aba, indice) => {
        const fundo = aba === abaAberta ? 0 : deTras.indexOf(aba) + 1
        const estiloDivisoria = {
          '--fundo': fundo,
          '--posicao': indice,
          '--cor': corDaAba(indiceSecao, indice),
        } as CSSProperties

        return (
          <div key={aba.caminho} className={estilos.divisoria} style={estiloDivisoria}>
            <NavLink
              to={aba.caminho}
              className={({ isActive }) => `${estilos.aba} ${isActive ? estilos.abaAtiva : ''}`}
            >
              {aba.titulo}
            </NavLink>
          </div>
        )
      })}
    </nav>
  )
}
