import type { ComponentPropsWithoutRef } from 'react'
import styles from './Button.module.css'

type ButtonProps = Omit<ComponentPropsWithoutRef<'button'>, 'className'> & {
  /** `secondary` is plain text, for what is not the screen's primary action. */
  variant?: 'primary' | 'secondary'
}

export function Button({ type = 'button', variant = 'primary', ...props }: ButtonProps) {
  const className = variant === 'primary' ? styles.button : styles.secondary
  return <button {...props} type={type} className={className} />
}
