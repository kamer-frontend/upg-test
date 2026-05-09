import type { Assembly, Sale, ServiceRecord } from '@/types/domain'

/** Sample dataset for empty first run — replaces paper workflows in demos */
export function getSeedSales(now: Date): Sale[] {
  const d = (m: number) =>
    new Date(now.getFullYear(), now.getMonth(), now.getDate() - m, 14, 30).toISOString()

  return [
    {
      id: 'ORD-SEED-TODAY-1',
      clientName: 'Alex Petrov',
      phone: '+1-415-555-0182',
      specs: [
        { label: 'CPU', value: 'AMD Ryzen 7 7700X' },
        { label: 'GPU', value: 'RTX 4070' },
        { label: 'RAM', value: '32GB DDR5' },
        { label: 'SSD', value: '2TB NVMe' },
      ],
      totalPrice: 1899,
      sellerName: 'Maria K.',
      assignedAssemblerName: 'Ivan P.',
      createdAt: d(0),
      status: 'sent_to_assembly',
    },
    {
      id: 'ORD-SEED-TODAY-2',
      clientName: 'Chen Wei',
      phone: '+86-139-5550-7741',
      specs: [
        { label: 'CPU', value: 'Intel Core i5-14600KF' },
        { label: 'GPU', value: 'RTX 4060 Ti' },
        { label: 'RAM', value: '16GB DDR5' },
        { label: 'SSD', value: '1TB NVMe' },
      ],
      totalPrice: 1249,
      sellerName: 'Dmitry S.',
      assignedAssemblerName: null,
      createdAt: d(0),
      status: 'created',
    },
    {
      id: 'ORD-SEED-OLD-3',
      clientName: 'Sofia Rossi',
      phone: '+39-333-555-9012',
      specs: [
        { label: 'CPU', value: 'AMD Ryzen 5 7600' },
        { label: 'GPU', value: 'RX 6700 XT' },
        { label: 'RAM', value: '16GB DDR5' },
        { label: 'SSD', value: '512GB NVMe + 2TB HDD' },
      ],
      totalPrice: 999,
      sellerName: 'Maria K.',
      assignedAssemblerName: null,
      createdAt: d(2),
      status: 'completed',
    },
    {
      id: 'ORD-SEED-YEST',
      clientName: 'Jonas Nielsen',
      phone: '+45-20-555-4411',
      specs: [{ label: 'Laptop model', value: 'ThinkPad refurb bundle' }],
      totalPrice: 739,
      sellerName: 'Dmitry S.',
      assignedAssemblerName: null,
      createdAt: d(1),
      status: 'completed',
    },
  ]
}

export function getSeedAssemblies(now: Date): Assembly[] {
  const iso = () => now.toISOString()
  return [
    {
      id: 'ASM-SEED-TODAY',
      saleId: 'ORD-SEED-TODAY-1',
      assemblerName: 'Ivan P.',
      status: 'in_progress',
      updatedAt: iso(),
    },
  ]
}

export function getSeedServices(now: Date): ServiceRecord[] {
  const d = () => now.toISOString()
  return [
    {
      id: 'SRV-SEED-1',
      clientName: 'Elena Vogt',
      phone: '+49-157-555-2202',
      problemDescription: 'GPU artefacts under load, driver crashes',
      takenBy: 'Nikolai R.',
      deviceDetails: 'Custom tower — RTX 3080 / B550 board',
      status: 'in_repair',
      createdAt: d(),
      updatedAt: d(),
    },
    {
      id: 'SRV-SEED-2',
      clientName: 'Alex Petrov',
      phone: '+1-415-555-0182',
      problemDescription: 'SSD clone + fresh Windows',
      takenBy: 'Nikolai R.',
      deviceDetails: 'Laptop Dell 15"',
      status: 'accepted',
      createdAt: d(),
      updatedAt: d(),
    },
  ]
}
