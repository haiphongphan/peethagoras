import type { ButtonHTMLAttributes } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant: 'primary' | 'secondary'
}

/** Figma: Button / Primary (2:57473) and Button / Secondary (2:57475). */
export default function Button({ variant, className = '', ...props }: ButtonProps) {
  return <button type="button" {...props} className={`button button-${variant} ${className}`} />
}
