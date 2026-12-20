import { useEffect, useRef } from 'react'

/** Opens the dialog of a finished shot after `delay` seconds. `leave` closes it before the action. */
export function useResultDialog(delay: number) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current!
    // Lets the splash and the puddle finish first.
    const timer = setTimeout(() => dialog.showModal(), delay * 1000)
    return () => {
      clearTimeout(timer)
      dialog.close()
    }
  }, [delay])

  /** Closing first gives the keyboard back to the formula input. */
  const leave = (action: () => void) => {
    dialogRef.current?.close()
    action()
  }

  return { dialogRef, leave }
}
