import { useState } from 'react'
import { Outlet } from 'react-router'
import { AbasDaPasta } from './AbasDaPasta'
import { Sidebar } from './Sidebar'
import estilos from './PastaLayout.module.css'

export function AppLayout() {
  const [menuAberto, setMenuAberto] = useState(true)

  return (
    <div className={estilos.fundo}>
      <div className={estilos.pasta}>
        <Sidebar aberta={menuAberto} onAlternar={() => setMenuAberto((aberto) => !aberto)} />

        <div className={estilos.corpo}>
          <AbasDaPasta />

          <div className={estilos.folhas}>
            <div className={estilos.folhaDeTras} aria-hidden="true" />
            <main className={estilos.folha}>
              <Outlet />
            </main>
          </div>
        </div>
      </div>
    </div>
  )
}