import Button from './Button.tsx'
import { COPY } from './copy.ts'

export default function PissButton({ disabled }: { disabled: boolean }) {
  return (
    <Button type="submit" variant="primary" className="piss-button" disabled={disabled}>
      {COPY.fire}
    </Button>
  )
}
