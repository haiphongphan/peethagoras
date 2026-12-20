import type { ReactNode, RefObject } from 'react'
import backdropUrl from '../assets/modal/dimmed-notebook.svg'
import wetPantsUrl from '../assets/modal/mascot-wet-pants.svg'
import zippingUpUrl from '../assets/modal/mascot-zipping-up.svg'
import vignetteLostUrl from '../assets/modal/vignette-lost.svg'
import vignetteWonUrl from '../assets/modal/vignette-won.svg'
import type { Level } from '../engine/types.ts'
import { COPY } from './copy.ts'

const ART = {
  won: { mascot: zippingUpUrl, decorations: vignetteWonUrl, note: COPY.winHeader },
  lost: { mascot: wetPantsUrl, decorations: vignetteLostUrl, note: COPY.loseHeader },
}

interface ResultModalProps {
  result: 'won' | 'lost'
  level: Level
  badge: string
  dialogRef: RefObject<HTMLDialogElement>
  onCancel: () => void
  /** Must contain the heading with the id "result-title". */
  children: ReactNode
}

/** The frame that 04 / Win modal (2:20) and 05 / Lose modal (2:22) share in Figma. */
export default function ResultModal({ result, level, badge, dialogRef, onCancel, children }: ResultModalProps) {
  const { mascot, decorations, note } = ART[result]

  return (
    <dialog ref={dialogRef} className={`result-modal ${result}`} aria-labelledby="result-title" onCancel={onCancel}>
      <div className="modal-stage">
        <img className="modal-backdrop" src={backdropUrl} alt="" />
        <p className="modal-context">
          <span>{`${COPY.gameName}     /     ${level.id} ${level.name}`}</span>
          <span>{note}</span>
        </p>
        <div className="modal-dialog">
          <div className="mascot-vignette">
            <img className="vignette-decorations" src={decorations} alt="" />
            <img className="vignette-mascot" src={mascot} alt="" />
            <span className="run-result-badge">{badge}</span>
          </div>
          <div className="result-and-actions">{children}</div>
        </div>
      </div>
    </dialog>
  )
}
