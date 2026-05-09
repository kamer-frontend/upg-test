import {
  getSeedAssemblies,
  getSeedSales,
  getSeedServices,
} from '@/data/seed'
import { useAssemblyStore } from '@/stores/assembly'
import { useSalesStore } from '@/stores/sales'
import { useServiceStore } from '@/stores/service'

/** Seeds sample records once when every collection is empty (first visit / cleared DB). */
export async function seedStoresIfEmpty() {
  const sales = useSalesStore()
  const assembly = useAssemblyStore()
  const service = useServiceStore()
  const empty =
    sales.items.length === 0 &&
    assembly.items.length === 0 &&
    service.items.length === 0
  if (!empty) return
  const now = new Date()
  sales.replaceAll(getSeedSales(now))
  assembly.replaceAll(getSeedAssemblies(now))
  service.replaceAll(getSeedServices(now))
  await Promise.all([sales.persist(), assembly.persist(), service.persist()])
}
