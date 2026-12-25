import type { ComponentPropsWithoutRef } from 'react'
import styles from './Button.module.css'

type ButtonProps = Omit<ComponentPropsWithoutRef<'button'>, 'className'> & {
  /** `primary` is the screen's one full-width action (DESIGN-3). */
  variant?: 'primary' | 'secondary'
}

export function Button({ type = 'button', variant = 'primary', ...props }: ButtonProps) {
  return <button {...props} type={type} className={`${styles.button} ${styles[variant]}`} />
}
