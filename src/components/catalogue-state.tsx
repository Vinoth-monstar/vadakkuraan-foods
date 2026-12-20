import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'
import type { Grain, Category } from '@/lib/catalogue'

// Keep the search and grain filters available when the shopper returns from a pack.
function useCatalogueFilters() {
  const [category, setCategory] = useState<Category | 'All'>('All')
  const [grain, setGrain] = useState<Grain | ''>('')
  const [search, setSearch] = useState('')
  return { category, setCategory, grain, setGrain, search, setSearch }
}
const Filters = createContext<ReturnType<typeof useCatalogueFilters> | null>(null)
export function CatalogueProvider({ children }: { children: ReactNode }) {
  const filters = useCatalogueFilters()
  return <Filters.Provider value={filters}>{children}</Filters.Provider>
}
export function useFilters() {
  const filters = useContext(Filters)
  if (!filters) throw new Error('Missing CatalogueProvider')
  return filters
}
