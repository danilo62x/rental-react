import type {
  Charge,
  ChargeStatus,
  Contract,
  ContractStatus,
  Maintenance,
  Property,
  PropertyStatus,
  PropertyType,
  ReceivablePoint,
  TypeSlice,
} from './types'

// ---- Property search / filter (public listings + app table) -----------------

export interface PropertyFilters {
  query: string
  type: PropertyType | ''
  status: PropertyStatus | ''
  neighborhood: string
  minRent: number | null
  maxRent: number | null
  bedrooms: number | null
}

export const EMPTY_PROPERTY_FILTERS: PropertyFilters = {
  query: '',
  type: '',
  status: '',
  neighborhood: '',
  minRent: null,
  maxRent: null,
  bedrooms: null,
}

export function searchProperties(list: Property[], query: string): Property[] {
  const q = query.trim().toLowerCase()
  if (!q) return list
  return list.filter(
    (p) =>
      p.title.toLowerCase().includes(q) ||
      p.neighborhood.toLowerCase().includes(q) ||
      p.city.toLowerCase().includes(q) ||
      p.address.toLowerCase().includes(q)
  )
}

export function filterProperties(list: Property[], f: PropertyFilters): Property[] {
  let out = list
  if (f.query) out = searchProperties(out, f.query)
  if (f.type) out = out.filter((p) => p.type === f.type)
  if (f.status) out = out.filter((p) => p.status === f.status)
  if (f.neighborhood) out = out.filter((p) => p.neighborhood === f.neighborhood)
  if (f.minRent != null) out = out.filter((p) => p.rent >= f.minRent!)
  if (f.maxRent != null) out = out.filter((p) => p.rent <= f.maxRent!)
  if (f.bedrooms != null) out = out.filter((p) => p.bedrooms >= f.bedrooms!)
  return out
}

export type SortKey = 'relevance' | 'rent-asc' | 'rent-desc' | 'area-desc' | 'recent'

export function sortProperties(list: Property[], key: SortKey): Property[] {
  const out = [...list]
  switch (key) {
    case 'rent-asc':
      return out.sort((a, b) => a.rent - b.rent)
    case 'rent-desc':
      return out.sort((a, b) => b.rent - a.rent)
    case 'area-desc':
      return out.sort((a, b) => b.area - a.area)
    case 'recent':
      return out.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    case 'relevance':
    default:
      return out.sort((a, b) => Number(b.featured) - Number(a.featured))
  }
}

export interface Paged<T> {
  items: T[]
  page: number
  pageCount: number
  total: number
}

export function paginate<T>(list: T[], page: number, pageSize: number): Paged<T> {
  const total = list.length
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const safe = Math.min(Math.max(1, page), pageCount)
  const start = (safe - 1) * pageSize
  return { items: list.slice(start, start + pageSize), page: safe, pageCount, total }
}

/** Properties available for rent (public site shows these). */
export function availableProperties(list: Property[]): Property[] {
  return list.filter((p) => p.status === 'disponivel' || p.status === 'reservado')
}

export function uniqueNeighborhoods(list: Property[]): string[] {
  return Array.from(new Set(list.map((p) => p.neighborhood))).sort()
}

// ---- Lookups ----------------------------------------------------------------

export function findBySlug(list: Property[], slug: string): Property | undefined {
  return list.find((p) => p.slug === slug)
}

export function propertyById(list: Property[], id: number | null): Property | undefined {
  if (id == null) return undefined
  return list.find((p) => p.id === id)
}

export function similarProperties(list: Property[], p: Property, limit = 3): Property[] {
  return availableProperties(list)
    .filter((x) => x.id !== p.id && (x.type === p.type || x.neighborhood === p.neighborhood))
    .slice(0, limit)
}

// ---- Contracts --------------------------------------------------------------

export interface ContractFilters {
  query: string
  status: ContractStatus | ''
}

export const EMPTY_CONTRACT_FILTERS: ContractFilters = { query: '', status: '' }

export function filterContracts(
  list: Contract[],
  f: ContractFilters,
  tenantName: (id: number) => string,
  propertyTitle: (id: number) => string
): Contract[] {
  const q = f.query.trim().toLowerCase()
  return list.filter((c) => {
    if (f.status && c.status !== f.status) return false
    if (q) {
      const hay = `${c.code} ${tenantName(c.tenantId)} ${propertyTitle(c.propertyId)}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
}

export function chargesForContract(charges: Charge[], contractId: number): Charge[] {
  return charges
    .filter((c) => c.contractId === contractId)
    .sort((a, b) => +new Date(b.dueDate) - +new Date(a.dueDate))
}

// ---- Charges (cobranças) ----------------------------------------------------

export interface ChargeFilters {
  query: string
  competency: string
  status: ChargeStatus | ''
}

export const EMPTY_CHARGE_FILTERS: ChargeFilters = { query: '', competency: '', status: '' }

/** Recompute status against today so persisted data ages correctly. */
export function liveChargeStatus(c: Charge): ChargeStatus {
  if (c.status === 'paga' || c.paidDate) return 'paga'
  return new Date(c.dueDate).getTime() < Date.now() ? 'atrasada' : 'pendente'
}

export function filterCharges(
  list: Charge[],
  f: ChargeFilters,
  contractCode: (id: number) => string,
  tenantName: (id: number) => string
): Charge[] {
  const q = f.query.trim().toLowerCase()
  return list
    .filter((c) => {
      if (f.competency && c.competency !== f.competency) return false
      if (f.status && liveChargeStatus(c) !== f.status) return false
      if (q) {
        const hay = `${contractCode(c.contractId)} ${tenantName(c.contractId)} ${c.competency}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
    .sort((a, b) => +new Date(b.dueDate) - +new Date(a.dueDate))
}

export function uniqueCompetencies(list: Charge[]): string[] {
  return Array.from(new Set(list.map((c) => c.competency))).sort().reverse()
}

export function openTotal(list: Charge[]): number {
  return list.filter((c) => liveChargeStatus(c) !== 'paga').reduce((s, c) => s + c.amount, 0)
}

export function overdueTotal(list: Charge[]): number {
  return list.filter((c) => liveChargeStatus(c) === 'atrasada').reduce((s, c) => s + c.amount, 0)
}

// ---- Dashboard metrics ------------------------------------------------------

export interface RentalMetrics {
  activeContracts: number
  occupancyRate: number
  receivableOpen: number
  defaultRate: number
  monthPayout: number
  overdueCount: number
}

function isSameMonth(iso: string): boolean {
  const d = new Date(iso)
  const now = new Date()
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
}

export function computeMetrics(
  properties: Property[],
  contracts: Contract[],
  charges: Charge[],
  ownerFeePct: (ownerId: number) => number
): RentalMetrics {
  const activeContracts = contracts.filter((c) => c.status === 'ativo' || c.status === 'atraso').length
  const rentable = properties.length
  const occupied = properties.filter((p) => p.status === 'alugado' || p.status === 'reservado').length
  const occupancyRate = rentable === 0 ? 0 : (occupied / rentable) * 100

  const receivableOpen = openTotal(charges)

  // default rate = overdue amount / total billed in current scope
  const billed = charges.reduce((s, c) => s + c.amount, 0)
  const overdue = overdueTotal(charges)
  const defaultRate = billed === 0 ? 0 : (overdue / billed) * 100

  // owner payout this month = paid charges' rent share minus admin fee
  let monthPayout = 0
  for (const c of charges) {
    if (liveChargeStatus(c) !== 'paga') continue
    if (!isSameMonth(c.paidDate ?? c.dueDate)) continue
    const contract = contracts.find((k) => k.id === c.contractId)
    if (!contract) continue
    const fee = ownerFeePct(contract.ownerId) / 100
    monthPayout += c.rent * (1 - fee)
  }

  const overdueCount = charges.filter((c) => liveChargeStatus(c) === 'atrasada').length

  return { activeContracts, occupancyRate, receivableOpen, defaultRate, monthPayout, overdueCount }
}

/** Property counts grouped by type (dashboard donut). */
export function countByType(properties: Property[]): TypeSlice[] {
  const out: Record<PropertyType, number> = { apartamento: 0, casa: 0, comercial: 0 }
  for (const p of properties) out[p.type]++
  return (Object.keys(out) as PropertyType[]).map((type) => ({ type, count: out[type] }))
}

export function countByStatus(properties: Property[]): Record<PropertyStatus, number> {
  const out: Record<PropertyStatus, number> = { disponivel: 0, alugado: 0, manutencao: 0, reservado: 0 }
  for (const p of properties) out[p.status]++
  return out
}

function monthKey(d: Date): string {
  return new Date(d.getFullYear(), d.getMonth(), 1).toISOString()
}

/** Received vs expected per month over a window (dashboard area chart). */
export function receivableSeries(charges: Charge[], back = 5): ReceivablePoint[] {
  const now = new Date()
  const buckets: { key: string; received: number; expected: number }[] = []
  const index = new Map<string, number>()
  for (let offset = -back; offset <= 0; offset++) {
    const d = new Date(now.getFullYear(), now.getMonth() + offset, 1)
    const key = monthKey(d)
    index.set(key, buckets.length)
    buckets.push({ key, received: 0, expected: 0 })
  }
  for (const c of charges) {
    const idx = index.get(monthKey(new Date(c.dueDate)))
    if (idx === undefined) continue
    buckets[idx].expected += c.amount
    if (liveChargeStatus(c) === 'paga') buckets[idx].received += c.amount
  }
  return buckets.map((b) => ({ month: b.key, received: b.received, expected: b.expected }))
}

/** Charges due in the next `days` and still open, soonest first. */
export function upcomingDue(charges: Charge[], days = 30): Charge[] {
  const now = Date.now()
  const limit = now + days * 86400000
  return charges
    .filter((c) => {
      if (liveChargeStatus(c) === 'paga') return false
      return new Date(c.dueDate).getTime() <= limit
    })
    .sort((a, b) => +new Date(a.dueDate) - +new Date(b.dueDate))
}

export function recentContracts(contracts: Contract[], limit = 5): Contract[] {
  return [...contracts].sort((a, b) => +new Date(b.startDate) - +new Date(a.startDate)).slice(0, limit)
}

// ---- Maintenance ------------------------------------------------------------

export function openMaintenanceCount(list: Maintenance[]): number {
  return list.filter((m) => m.status !== 'concluido').length
}
