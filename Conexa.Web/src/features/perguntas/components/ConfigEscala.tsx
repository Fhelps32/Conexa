import { classeEntrada } from '@/shared/components/estilos'
import type { EscalaNota } from '../types'

interface ConfigEscalaProps {
  escala: EscalaNota
  onChange: (escala: EscalaNota) => void
}

const INICIOS = [0, 1]
const FINS = [5, 7, 10]

export function ConfigEscala({ escala, onChange }: ConfigEscalaProps) {
  function mudar<K extends keyof EscalaNota>(campo: K, valor: EscalaNota[K]) {
    onChange({ ...escala, [campo]: valor })
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div>
        <label htmlFor="escala-minimo" className="mb-1 block text-xs font-medium text-texto-suave">
          Começa em
        </label>
        <select
          id="escala-minimo"
          value={escala.minimo}
          onChange={(e) => mudar('minimo', Number(e.target.value))}
          className={`${classeEntrada} cursor-pointer`}
        >
          {INICIOS.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="escala-maximo" className="mb-1 block text-xs font-medium text-texto-suave">
          Vai até
        </label>
        <select
          id="escala-maximo"
          value={escala.maximo}
          onChange={(e) => mudar('maximo', Number(e.target.value))}
          className={`${classeEntrada} cursor-pointer`}
        >
          {FINS.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="escala-rotulo-minimo" className="mb-1 block text-xs font-medium text-texto-suave">
          Texto da menor nota <span className="font-normal">(opcional)</span>
        </label>
        <input
          id="escala-rotulo-minimo"
          type="text"
          maxLength={40}
          value={escala.rotuloMinimo}
          onChange={(e) => mudar('rotuloMinimo', e.target.value)}
          placeholder="Ex.: Muito insatisfeito"
          className={classeEntrada}
        />
      </div>
      <div>
        <label htmlFor="escala-rotulo-maximo" className="mb-1 block text-xs font-medium text-texto-suave">
          Texto da maior nota <span className="font-normal">(opcional)</span>
        </label>
        <input
          id="escala-rotulo-maximo"
          type="text"
          maxLength={40}
          value={escala.rotuloMaximo}
          onChange={(e) => mudar('rotuloMaximo', e.target.value)}
          placeholder="Ex.: Muito satisfeito"
          className={classeEntrada}
        />
      </div>
    </div>
  )
}
