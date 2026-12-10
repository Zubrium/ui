import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Merge conditional classes and resolve conflicting Tailwind utilities. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Preserve Base UI's state callback when a component adds default classes. */
export function withStateClassName<State>(defaults: string, className?: string | ((state: State) => string | undefined)) {
  return typeof className === 'function'
    ? (state: State) => cn(defaults, className(state))
    : cn(defaults, className)
}
