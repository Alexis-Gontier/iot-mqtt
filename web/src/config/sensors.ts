import { DropletsIcon, type LucideIcon, ThermometerIcon } from 'lucide-react'

export type Sensor = {
  name: string
  label: string
  icon: LucideIcon
  min: number
  max: number
}

export const sensors: Sensor[] = [
  { name: 'temperature', label: 'Température', icon: ThermometerIcon, min: 18, max: 24 },
  { name: 'humidite', label: 'Humidité', icon: DropletsIcon, min: 35, max: 55 },
]
