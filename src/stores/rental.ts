import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { CHARGES, CONTRACTS, MAINTENANCE, OWNERS, PROPERTIES, TENANTS, photoUrl } from '@/data/mock'
import {
  EMPTY_CHARGE_FILTERS,
  EMPTY_CONTRACT_FILTERS,
  EMPTY_PROPERTY_FILTERS,
  type ChargeFilters,
  type ContractFilters,
  type PropertyFilters,
} from '@/data/query'
import type {
  Charge,
  Contract,
  Maintenance,
  MaintenanceStatus,
  Owner,
  Property,
  PropertyStatus,
  Tenant,
} from '@/data/types'

function slugify(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function pad2(n: number) {
  return String(n).padStart(2, '0')
}

/** Draft used by the new-property modal. */
export interface PropertyDraft {
  title: string
  type: Property['type']
  status: PropertyStatus
  rent: number
  condo: number
  iptu: number
  bedrooms: number
  bathrooms: number
  parking: number
  area: number
  address: string
  neighborhood: string
  city: string
  ownerId: number
}

/** Draft used by the new-contract modal. */
export interface ContractDraft {
  propertyId: number
  tenantId: number
  startDate: string
  endDate: string
  rent: number
  dueDay: number
  index: Contract['index']
  guarantee: Contract['guarantee']
}

/** Draft used by the open-maintenance modal. */
export interface MaintenanceDraft {
  propertyId: number
  contractId: number | null
  type: Maintenance['type']
  title: string
  description: string
  priority: Maintenance['priority']
  cost: number
}

interface RentalState {
  properties: Property[]
  owners: Owner[]
  tenants: Tenant[]
  contracts: Contract[]
  charges: Charge[]
  maintenance: Maintenance[]

  propertyFilters: PropertyFilters
  contractFilters: ContractFilters
  chargeFilters: ChargeFilters

  // Properties
  addProperty: (draft: PropertyDraft) => Property
  updateProperty: (id: number, patch: Partial<Property>) => void
  setPropertyStatus: (id: number, status: PropertyStatus) => void
  removeProperty: (id: number) => void

  // Contracts
  createContract: (draft: ContractDraft) => Contract

  // Charges
  markChargePaid: (id: number) => void
  /** generate the current competência invoice for every active contract that lacks it */
  generateCharges: () => number

  // Maintenance
  openMaintenance: (draft: MaintenanceDraft) => Maintenance
  setMaintenanceStatus: (id: number, status: MaintenanceStatus, scheduledAt?: string) => void

  // Filters (persisted)
  setPropertyFilters: (patch: Partial<PropertyFilters>) => void
  resetPropertyFilters: () => void
  setContractFilters: (patch: Partial<ContractFilters>) => void
  resetContractFilters: () => void
  setChargeFilters: (patch: Partial<ChargeFilters>) => void
  resetChargeFilters: () => void

  reset: () => void
}

let seq = 1000
const nextId = () => ++seq

export const useRentalStore = create<RentalState>()(
  persist(
    (set, get) => ({
      properties: PROPERTIES,
      owners: OWNERS,
      tenants: TENANTS,
      contracts: CONTRACTS,
      charges: CHARGES,
      maintenance: MAINTENANCE,

      propertyFilters: EMPTY_PROPERTY_FILTERS,
      contractFilters: EMPTY_CONTRACT_FILTERS,
      chargeFilters: EMPTY_CHARGE_FILTERS,

      addProperty(draft) {
        const id = nextId()
        const property: Property = {
          id,
          slug: `${slugify(draft.title)}-${id}`,
          title: draft.title,
          type: draft.type,
          status: draft.status,
          rent: draft.rent,
          condo: draft.condo,
          iptu: draft.iptu,
          bedrooms: draft.bedrooms,
          bathrooms: draft.bathrooms,
          parking: draft.parking,
          area: draft.area,
          address: draft.address,
          neighborhood: draft.neighborhood,
          city: draft.city,
          state: 'SP',
          description: '',
          amenities: [],
          photos: 4,
          ownerId: draft.ownerId,
          featured: false,
          createdAt: new Date().toISOString().slice(0, 10),
        }
        set({ properties: [property, ...get().properties] })
        return property
      },
      updateProperty(id, patch) {
        set({ properties: get().properties.map((p) => (p.id === id ? { ...p, ...patch } : p)) })
      },
      setPropertyStatus(id, status) {
        get().updateProperty(id, { status })
      },
      removeProperty(id) {
        set({ properties: get().properties.filter((p) => p.id !== id) })
      },

      createContract(draft) {
        const id = nextId()
        const prop = get().properties.find((p) => p.id === draft.propertyId)
        const contract: Contract = {
          id,
          code: `CT-${2025000 + id}`,
          propertyId: draft.propertyId,
          tenantId: draft.tenantId,
          ownerId: prop?.ownerId ?? get().owners[0].id,
          startDate: draft.startDate,
          endDate: draft.endDate,
          rent: draft.rent,
          dueDay: draft.dueDay,
          index: draft.index,
          guarantee: draft.guarantee,
          status: 'ativo',
        }
        set({
          contracts: [contract, ...get().contracts],
          tenants: get().tenants.map((t) => (t.id === draft.tenantId ? { ...t, contractId: id } : t)),
        })
        // mark the property as rented
        get().setPropertyStatus(draft.propertyId, 'alugado')
        return contract
      },

      markChargePaid(id) {
        set({
          charges: get().charges.map((c) =>
            c.id === id ? { ...c, status: 'paga', paidDate: new Date().toISOString().slice(0, 10) } : c
          ),
        })
      },
      generateCharges() {
        const now = new Date()
        const competency = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}`
        const active = get().contracts.filter((c) => c.status === 'ativo' || c.status === 'atraso')
        const existing = new Set(
          get().charges.filter((c) => c.competency === competency).map((c) => c.contractId)
        )
        const fresh: Charge[] = []
        for (const c of active) {
          if (existing.has(c.id)) continue
          const prop = get().properties.find((p) => p.id === c.propertyId)
          if (!prop) continue
          const id = nextId()
          const amount = c.rent + prop.condo + prop.iptu
          const dueDate = `${competency}-${pad2(Math.min(c.dueDay, 28))}`
          fresh.push({
            id,
            contractId: c.id,
            competency,
            amount,
            rent: c.rent,
            condo: prop.condo,
            iptu: prop.iptu,
            dueDate,
            paidDate: null,
            status: 'pendente',
            barcode: `34191.${pad2(c.id)}${pad2(now.getMonth() + 1)} ${String(amount).padStart(5, '0')}.000000 ${now.getFullYear()}`,
          })
        }
        if (fresh.length) set({ charges: [...fresh, ...get().charges] })
        return fresh.length
      },

      openMaintenance(draft) {
        const id = nextId()
        const ticket: Maintenance = {
          id,
          code: `OS-${4000 + id}`,
          propertyId: draft.propertyId,
          contractId: draft.contractId,
          type: draft.type,
          title: draft.title,
          description: draft.description,
          status: 'aberto',
          priority: draft.priority,
          openedAt: new Date().toISOString().slice(0, 10),
          scheduledAt: null,
          cost: draft.cost,
        }
        set({ maintenance: [ticket, ...get().maintenance] })
        return ticket
      },
      setMaintenanceStatus(id, status, scheduledAt) {
        set({
          maintenance: get().maintenance.map((m) =>
            m.id === id
              ? { ...m, status, scheduledAt: scheduledAt ?? (status === 'agendado' ? m.scheduledAt : m.scheduledAt) }
              : m
          ),
        })
      },

      setPropertyFilters(patch) {
        set({ propertyFilters: { ...get().propertyFilters, ...patch } })
      },
      resetPropertyFilters() {
        set({ propertyFilters: EMPTY_PROPERTY_FILTERS })
      },
      setContractFilters(patch) {
        set({ contractFilters: { ...get().contractFilters, ...patch } })
      },
      resetContractFilters() {
        set({ contractFilters: EMPTY_CONTRACT_FILTERS })
      },
      setChargeFilters(patch) {
        set({ chargeFilters: { ...get().chargeFilters, ...patch } })
      },
      resetChargeFilters() {
        set({ chargeFilters: EMPTY_CHARGE_FILTERS })
      },

      reset() {
        set({
          properties: PROPERTIES,
          owners: OWNERS,
          tenants: TENANTS,
          contracts: CONTRACTS,
          charges: CHARGES,
          maintenance: MAINTENANCE,
          propertyFilters: EMPTY_PROPERTY_FILTERS,
          contractFilters: EMPTY_CONTRACT_FILTERS,
          chargeFilters: EMPTY_CHARGE_FILTERS,
        })
      },
    }),
    {
      name: 'rn-rental',
      partialize: (s) => ({
        properties: s.properties,
        owners: s.owners,
        tenants: s.tenants,
        contracts: s.contracts,
        charges: s.charges,
        maintenance: s.maintenance,
        propertyFilters: s.propertyFilters,
        contractFilters: s.contractFilters,
        chargeFilters: s.chargeFilters,
      }),
    }
  )
)

// Convenience selectors / lookups bound to the store data.
export function useLookups() {
  const properties = useRentalStore((s) => s.properties)
  const tenants = useRentalStore((s) => s.tenants)
  const owners = useRentalStore((s) => s.owners)
  const contracts = useRentalStore((s) => s.contracts)
  return {
    propertyById: (id: number) => properties.find((p) => p.id === id),
    propertyTitle: (id: number) => properties.find((p) => p.id === id)?.title ?? '—',
    tenantById: (id: number) => tenants.find((t) => t.id === id),
    tenantName: (id: number) => tenants.find((t) => t.id === id)?.name ?? '—',
    ownerById: (id: number) => owners.find((o) => o.id === id),
    ownerName: (id: number) => owners.find((o) => o.id === id)?.name ?? '—',
    contractById: (id: number) => contracts.find((c) => c.id === id),
    contractCode: (id: number) => contracts.find((c) => c.id === id)?.code ?? '—',
    contractTenantName: (contractId: number) => {
      const c = contracts.find((k) => k.id === contractId)
      return c ? tenants.find((t) => t.id === c.tenantId)?.name ?? '—' : '—'
    },
  }
}

export { photoUrl }
