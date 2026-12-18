import type { CSSProperties } from 'react'
import type { ContagemDeResposta } from '../types'
import { percentual } from '../formatos'

interface BarrasDeContagemProps {
  contagens: ContagemDeResposta[]
  total: number
  rotulo: (contagem: ContagemDeResposta, indice: number) => string
}

export function BarrasDeContagem({ contagens, total, rotulo }: BarrasDeContagemProps) {
  const maior = Math.max(...contagens.map((c) => c.quantidade))

  return (
    <ul className="space-y-3">
      {contagens.map((contagem, indice) => {
        const texto = rotulo(contagem, indice)
        const fatia = percentual(contagem.quantidade, total)
        const largura = total ? (contagem.quantidade / total) * 100 : 0
        const destaque = contagem.quantidade > 0 && contagem.quantidade === maior
        return (
          <li
            key={indice}
            title={`${texto}: ${contagem.quantidade} ${contagem.quantidade === 1 ? 'resposta' : 'respostas'} (${fatia})`}
            className="entrar-linha"
            style={{ '--ordem': indice } as CSSProperties}
          >
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className={destaque ? 'font-medium text-aero-800' : 'text-texto'}>{texto}</span>
              <span className="shrink-0 text-texto-suave tabular-nums">
                <strong className="font-semibold text-aero-800">{fatia}</strong> · {contagem.quantidade}
              </span>
            </div>
            <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-papel-3" aria-hidden="true">
              <div
                className={`h-full rounded-full transition-[width] duration-500 ${destaque ? 'bg-aero-700' : 'bg-aero-400'}`}
                style={{ width: `${largura}%` }}
              />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
