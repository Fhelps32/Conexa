import { useState, type CSSProperties } from 'react'
import { Outlet } from 'react-router'
import { AbasDaPasta } from './AbasDaPasta'
import { Sidebar } from './Sidebar'
import { useAbaAtiva } from './useAbaAtiva'
import estilos from './PastaLayout.module.css'

export function AppLayout() {
  const [menuAberto, setMenuAberto] = useState(true)
  const { pathname, secao, aba, cor } = useAbaAtiva()

  return (
    <div className={estilos.pasta}>
      <Sidebar aberta={menuAberto} onAlternar={() => setMenuAberto((aberto) => !aberto)} />

      <div className={estilos.corpo} style={{ '--cor-aba-ativa': cor } as CSSProperties}>
        <div className={estilos.topo}>
          {secao?.titulo ?? 'Conexa'}
          {aba && <span className="text-aero-400"> / {aba.titulo}</span>}
        </div>

        <div className={estilos.folhas}>
          <AbasDaPasta />
          <main className={`${estilos.folha} papel-pautado`}>
            <div key={pathname} className={estilos.conteudo}>
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
