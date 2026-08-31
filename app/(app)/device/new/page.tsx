import type { Metadata } from 'next'
import { TokenForm } from '@/components/device/token-form'

export const metadata: Metadata = {
  title: 'Novo dispositivo',
}

export default function NewDevicePage() {
  return (
    <TokenForm
      title="Novo dispositivo IoT"
      description="Gere o token que o sensor vai usar no header x-api-key para enviar registros para as atividades."
    />
  )
}
