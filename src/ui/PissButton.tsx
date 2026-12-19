import { COPY } from './copy.ts'

export default function PissButton({ disabled }: { disabled: boolean }) {
  return (
    <button type="submit" className="piss-button" disabled={disabled}>
      {COPY.fire}
    </button>
  )
}
