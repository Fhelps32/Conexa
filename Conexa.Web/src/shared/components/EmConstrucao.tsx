import { FolderOpen } from 'lucide-react'

interface EmConstrucaoProps {
  titulo: string
}

export function EmConstrucao({ titulo }: EmConstrucaoProps) {
  return (
    <section>
      <h1 className="text-xl font-semibold text-aero-800">{titulo}</h1>

      <div className="mt-12 flex flex-col items-center gap-2 text-center text-texto-suave">
        <span className="mb-2 grid size-14 place-items-center rounded-xl bg-pasta-100 text-pasta-600">
          <FolderOpen size={28} />
        </span>
        <p className="font-semibold text-texto">Esta folha ainda está em branco.</p>
        <p className="text-sm">Vamos preenchê-la nas próximas etapas.</p>
      </div>
    </section>
  )
}