import type { ComponentPropsWithoutRef } from 'react'
import styles from './Button.module.css'

export function Button({ type = 'button', ...props }: Omit<ComponentPropsWithoutRef<'button'>, 'className'>) {
  return <button {...props} type={type} className={styles.button} />
}
