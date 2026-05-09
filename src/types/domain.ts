export type SaleStatus = 'created' | 'sent_to_assembly' | 'completed'

export type AssemblyStatus = 'in_progress' | 'windows_installed' | 'ready'

export type ServiceStatus = 'accepted' | 'in_repair' | 'done' | 'given_back'

export interface PcSpec {
  label: string
  value: string
}

/** Sales order persisted in IndexedDB — primary customer-facing tracking ID */
export interface Sale {
  id: string
  clientName: string
  phone: string
  specs: PcSpec[]
  totalPrice: number
  sellerName: string
  /** Seller’s assembly assignee (“kimga topshirildi”); prefills SBORKA when the order goes to assembly. */
  assignedAssemblerName: string | null
  createdAt: string
  status: SaleStatus
}

export interface Assembly {
  id: string
  saleId: string
  assemblerName: string | null
  status: AssemblyStatus
  updatedAt: string
}

export interface ServiceRecord {
  id: string
  clientName: string
  phone: string
  problemDescription: string
  takenBy: string
  deviceDetails: string
  status: ServiceStatus
  createdAt: string
  updatedAt: string
}

export type HistoryEventType = 'sale' | 'assembly' | 'service'

export interface HistoryEvent {
  type: HistoryEventType
  at: string
  title: string
  detail: string
}
