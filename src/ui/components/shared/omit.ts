export type DistributiveOmit<T, K extends PropertyKey> = T extends object
  ? Omit<T, Extract<keyof T, K>>
  : never

export function omitProps<T extends object, K extends PropertyKey>(
  source: T,
  keys: readonly K[],
): DistributiveOmit<T, K> {
  const result = { ...source }
  for (const key of keys) Reflect.deleteProperty(result, key)
  return result as unknown as DistributiveOmit<T, K>
}
