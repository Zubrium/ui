import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

const memory = new Map<string, string>()
const fallbackStorage: Storage = {
  get length() {
    return memory.size
  },
  clear: () => memory.clear(),
  getItem: (key) => memory.get(String(key)) ?? null,
  key: (index) => Array.from(memory.keys())[index] ?? null,
  removeItem: (key) => memory.delete(String(key)),
  setItem: (key, value) => memory.set(String(key), String(value)),
}

Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: window.localStorage || fallbackStorage,
})

afterEach(() => {
  cleanup()
})
