// Domain model for the property-rental (locação) template. Human-readable
// labels render via i18n keys (type, status, índices); raw values (titles,
// addresses, names, money) live in the mock data and stores directly.

export type PropertyType = 'apartamento' | 'casa' | 'comercial'
export type PropertyStatus = 'disponivel' | 'alugado' | 'manutencao' | 'reservado'

export interface Property {
  id: number
  slug: string
  title: string
  type: PropertyType
  status: PropertyStatus
  /** monthly asking rent (BRL) */
  rent: number
  /** monthly condo fee (BRL) — 0 when not applicable */
  condo: number
  /** monthly IPTU instalment (BRL) */
  iptu: number
  bedrooms: number
  bathrooms: number
  parking: number
  /** usable area in m² */
  area: number
  address: string
  neighborhood: string
  city: string
  state: string
  description: string
  /** i18n key suffixes under `amenities.<key>` */
  amenities: string[]
  /** number of photos; URLs derived from slug via photoUrl() */
  photos: number
  ownerId: number
  featured: boolean
  createdAt: string
}

export interface Owner {
  id: number
  name: string
  email: string
  phone: string
  /** % of rent retained as management fee (admin) — owner receives the rest */
  feePct: number
  /** bank account label for payouts (mock) */
  bank: string
}

/** Reajuste index used at contract renewal. */
export type RentIndex = 'IGPM' | 'IPCA' | 'INCC'
/** Guarantee modality. */
export type Guarantee = 'fiador' | 'caucao' | 'seguro' | 'titulo'
export type ContractStatus = 'ativo' | 'encerrado' | 'atraso'

export interface Contract {
  id: number
  code: string
  propertyId: number
  tenantId: number
  ownerId: number
  /** ISO date */
  startDate: string
  /** ISO date */
  endDate: string
  /** monthly rent agreed in the contract (BRL) */
  rent: number
  /** day of the month the rent is due (1–28) */
  dueDay: number
  index: RentIndex
  guarantee: Guarantee
  status: ContractStatus
}

export interface Tenant {
  id: number
  name: string
  email: string
  phone: string
  document: string
  /** active contract id — null for prospects without a lease */
  contractId: number | null
  since: string
}

export type ChargeStatus = 'paga' | 'pendente' | 'atrasada'

export interface Charge {
  id: number
  contractId: number
  /** competência YYYY-MM */
  competency: string
  /** total invoice amount (rent + condo + iptu) (BRL) */
  amount: number
  rent: number
  condo: number
  iptu: number
  /** ISO due date */
  dueDate: string
  /** ISO date settled — null while open */
  paidDate: string | null
  status: ChargeStatus
  /** mock boleto / barcode reference */
  barcode: string
}

export type MaintenanceType = 'hidraulica' | 'eletrica' | 'pintura' | 'estrutural' | 'eletrodomestico' | 'outro'
export type MaintenanceStatus = 'aberto' | 'agendado' | 'concluido'
export type MaintenancePriority = 'baixa' | 'media' | 'alta'

export interface Maintenance {
  id: number
  code: string
  propertyId: number
  contractId: number | null
  type: MaintenanceType
  title: string
  description: string
  status: MaintenanceStatus
  priority: MaintenancePriority
  /** ISO date opened */
  openedAt: string
  /** ISO date scheduled — null while only open */
  scheduledAt: string | null
  /** estimated cost (BRL) */
  cost: number
}

// ---- Dashboard chart point shapes -------------------------------------------

export interface ReceivablePoint {
  /** first-of-month ISO */
  month: string
  received: number
  expected: number
}

export interface TypeSlice {
  type: PropertyType
  count: number
}
