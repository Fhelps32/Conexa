interface EmConstrucaoProps {
  titulo: string
}

export function EmConstrucao({ titulo }: EmConstrucaoProps) {
  return (
    <section>
      <span className="rotulo">Em preparação</span>
      <h1 className="mt-3 text-[1.65rem] font-semibold tracking-tight text-aero-800">{titulo}</h1>

      <div className="mt-12 flex justify-center">
        <div className="entrar">
          <div className="fita w-80 rotate-2 bg-[#fbe9a6] px-6 pt-8 pb-7 text-center shadow-[0_12px_24px_-10px_rgb(60_45_20/0.45)] [background-image:var(--textura-papel)]">
            <p className="font-medium text-aero-800">Esta folha ainda está em branco.</p>
            <p className="mt-2 text-sm text-pasta-700">Vamos preenchê-la nas próximas etapas.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
