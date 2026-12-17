export function semChave<T extends object>(objeto: T, chave: keyof T): T {
  const copia = { ...objeto }
  delete copia[chave]
  return copia
}
