import type { Metadata } from 'next'
import { MetricTemplateForm } from '@/components/metric/metric-template-form'

export const metadata: Metadata = {
  title: 'Novo tipo de medição',
}

export default function NewMetricTemplatePage() {
  return (
    <MetricTemplateForm
      title="Novo tipo de medição"
      description="Grandeza que as atividades da universidade podem receber: chuva, energia, vento, resíduos e o que mais for necessário."
    />
  )
}
