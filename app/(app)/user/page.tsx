import type { Metadata } from 'next'
import { UserView } from './user-view'

export const metadata: Metadata = {
  title: 'Usuários',
}

export default function UserPage() {
  return <UserView />
}
