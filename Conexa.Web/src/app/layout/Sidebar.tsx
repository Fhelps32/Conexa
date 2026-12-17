import type { CSSProperties } from 'react'
import { FolderOpen, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { NavLink } from 'react-router'
import { secoes } from '../navegacao'
import { corDaSecao } from './useAbaAtiva'
import estilos from './PastaLayout.module.css'

interface SidebarProps {
  aberta: boolean
  onAlternar: () => void
}

export function Sidebar({ aberta, onAlternar }: SidebarProps) {
  return (
    <aside className={`${estilos.lombada} ${aberta ? '' : estilos.lombadaFechada}`}>
      <div className="flex items-center gap-3 px-1.5">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-div-2 text-estojo-escuro shadow-[inset_0_-3px_0_rgb(0_0_0/0.15)]">
          <FolderOpen size={20} />
        </span>
        {aberta && (
          <span className="leading-tight">
            <strong className="block text-[1.05rem] font-semibold tracking-tight text-white">Conexa</strong>
            <span className="font-mono text-[0.65rem] tracking-[0.12em] text-aero-300 uppercase">Egressos · UGB</span>
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2">
        {aberta && <span className={estilos.rotuloGrupo}>Gavetas</span>}
        <nav className="flex flex-col gap-1.5" aria-label="Seções">
          {secoes.map(({ caminho, titulo, icone: Icone }, indice) => (
            <NavLink
              key={caminho}
              to={caminho}
              title={titulo}
              style={{ '--cor-secao': corDaSecao(indice) } as CSSProperties}
              className={({ isActive }) => `${estilos.itemMenu} ${isActive ? estilos.itemMenuAtivo : ''}`}
            >
              <Icone size={19} className="shrink-0" />
              {aberta && titulo}
              {aberta && <span className={estilos.corGaveta} aria-hidden="true" />}
            </NavLink>
          ))}
        </nav>
      </div>

      {aberta && (
        <div className={estilos.portaEtiqueta}>
          <div className={estilos.etiqueta}>
            <span className="block font-mono text-[0.6rem] tracking-[0.12em] text-texto-suave uppercase">Setor</span>
            <strong className="block text-sm font-semibold">Marketing UGB</strong>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={onAlternar}
        aria-label={aberta ? 'Recolher menu' : 'Abrir menu'}
        className={estilos.itemMenu}
      >
        {aberta ? <PanelLeftClose size={19} /> : <PanelLeftOpen size={19} />}
        {aberta && 'Recolher'}
      </button>
    </aside>
  )
}
