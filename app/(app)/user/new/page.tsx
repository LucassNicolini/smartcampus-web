import type { Metadata } from 'next'
import { UserForm } from '@/components/user/user-form'

export const metadata: Metadata = {
  title: 'Novo usuário',
}

export default function NewUserPage() {
  return (
    <UserForm
      title="Novo usuário"
      description="Cadastre uma pessoa da equipe e defina o perfil de acesso dela. O usuário só enxerga os dados desta universidade."
    />
  )
}
