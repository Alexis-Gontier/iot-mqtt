export const ledOrders = [
  { order: 'allumer', label: 'Allumer' },
  { order: 'eteindre', label: 'Éteindre' },
  { order: 'clignoter', label: 'Clignoter' },
] as const

export type LedOrder = (typeof ledOrders)[number]['order']
