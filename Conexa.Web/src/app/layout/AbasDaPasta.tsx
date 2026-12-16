import type { CSSProperties } from 'react'
import { NavLink, useLocation } from 'react-router'
import { secaoDoCaminho } from '../navegacao'
import estilos from './PastaLayout.module.css'

const TOTAL_CORES_ABA = 5

export function AbasDaPasta() {
  const { pathname } = useLocation()
  const secao = secaoDoCaminho(pathname)

  if (!secao) return null

  return (
    <nav className={estilos.abas} aria-label={`Abas de ${secao.titulo}`}>
      {secao.abas.map((aba, indice) => {
        const cor = { '--cor-aba': `var(--color-aba-${(indice % TOTAL_CORES_ABA) + 1})` } as CSSProperties

        return (
          <NavLink
            key={aba.caminho}
            to={aba.caminho}
            style={cor}
            className={({ isActive }) => `${estilos.aba} ${isActive ? estilos.abaAtiva : ''}`}
          >
            {aba.titulo}
          </NavLink>
        )
      })}
    </nav>
  )
}