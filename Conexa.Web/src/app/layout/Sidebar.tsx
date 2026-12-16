import { FolderOpen, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { NavLink } from 'react-router'
import { secoes } from '../navegacao'
import estilos from './PastaLayout.module.css'

interface SidebarProps {
  aberta: boolean
  onAlternar: () => void
}

export function Sidebar({ aberta, onAlternar }: SidebarProps) {
  return (
    <aside className={`${estilos.lombada} ${aberta ? '' : estilos.lombadaFechada}`}>
      <div className="flex items-center gap-3 px-1.5 text-white">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-pasta-300 text-aero-800">
          <FolderOpen size={20} />
        </span>
        {aberta && (
          <span className="leading-tight">
            <strong className="block text-base font-semibold">Conexa</strong>
            <span className="text-xs text-aero-300">Egressos UGB</span>
          </span>
        )}
      </div>

      <nav className="flex flex-1 flex-col gap-1" aria-label="Seções">
        {secoes.map(({ caminho, titulo, icone: Icone }) => (
          <NavLink
            key={caminho}
            to={caminho}
            title={titulo}
            className={({ isActive }) => `${estilos.itemMenu} ${isActive ? estilos.itemMenuAtivo : ''}`}
          >
            <Icone size={20} className="shrink-0" />
            {aberta && titulo}
          </NavLink>
        ))}
      </nav>

      <button
        type="button"
        onClick={onAlternar}
        aria-label={aberta ? 'Fechar menu' : 'Abrir menu'}
        className={`${estilos.itemMenu} cursor-pointer`}
      >
        {aberta ? <PanelLeftClose size={20} /> : <PanelLeftOpen size={20} />}
        {aberta && 'Recolher'}
      </button>
    </aside>
  )
}