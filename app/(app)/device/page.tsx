import type { Metadata } from 'next'
import { DeviceView } from './device-view'

export const metadata: Metadata = {
  title: 'Dispositivos IoT',
}

export default function DevicePage() {
  return <DeviceView />
}
