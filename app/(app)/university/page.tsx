import type { Metadata } from 'next'
import { UniversityView } from './university-view'

export const metadata: Metadata = {
  title: 'Universidade',
}

export default function UniversityPage() {
  return <UniversityView />
}
