import type { Metadata } from 'next'
import { MetricView } from './metric-view'

export const metadata: Metadata = {
  title: 'Tipos de medição',
}

export default function MetricPage() {
  return <MetricView />
}
