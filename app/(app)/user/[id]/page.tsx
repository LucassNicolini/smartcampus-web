import type { Metadata } from 'next'
import { UserEditView } from './user-edit-view'

export const metadata: Metadata = {
  title: 'Editar usuário',
}

export default async function UserEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  return <UserEditView id={id} />
}
