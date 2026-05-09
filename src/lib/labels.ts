import type {
  AssemblyStatus,
  SaleStatus,
  ServiceStatus,
} from '@/types/domain'

export const SALE_STATUS_LABELS: Record<SaleStatus, string> = {
  created: 'Created',
  sent_to_assembly: 'Sent to Assembly',
  completed: 'Completed',
}

export const ASSEMBLY_STATUS_LABELS: Record<AssemblyStatus, string> = {
  in_progress: 'In Progress',
  windows_installed: 'Windows Installed',
  ready: 'Ready',
}

export const SERVICE_STATUS_LABELS: Record<ServiceStatus, string> = {
  accepted: 'Accepted',
  in_repair: 'In Repair',
  done: 'Done',
  given_back: 'Given back',
}
