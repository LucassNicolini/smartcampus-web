import { redirect } from 'next/navigation'
import { DEFAULT_UNIVERSITY } from '@/lib/api-client'

export default function MapRedirectPage() {
  redirect(`/public/${DEFAULT_UNIVERSITY}/map`)
}
