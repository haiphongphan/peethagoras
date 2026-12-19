import { useEffect, useRef } from 'react'
import { SPLASH_LIFE } from '../render/particles.ts'

/** Opens the dialog of a finished shot. `leave` closes it before the action. */
export function useResultDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current!
    // Lets the splash finish first.
    const timer = setTimeout(() => dialog.showModal(), SPLASH_LIFE * 1000)
    return () => {
      clearTimeout(timer)
      dialog.close()
    }
  }, [])

  /** Closing first gives the keyboard back to the formula input. */
  const leave = (action: () => void) => {
    dialogRef.current?.close()
    action()
  }

  return { dialogRef, leave }
}
