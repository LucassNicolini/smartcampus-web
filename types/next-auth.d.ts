import type { DefaultSession } from 'next-auth'
import type { UserRole } from '@/lib/types'

declare module 'next-auth' {
  interface Session {
    accessToken: string
    accessTokenExpiresAt: string
    user: {
      id: string
      slug: string
      role: UserRole
      jobTitle: string | null
      universityId: string | null
      universitySlug: string | null
      universityName: string | null
    } & DefaultSession['user']
  }

  interface User {
    slug: string
    role: UserRole
    jobTitle: string | null
    universityId: string | null
    universitySlug: string | null
    universityName: string | null
    accessToken: string
    accessTokenExpiresAt: string
  }
}

declare module '@auth/core/jwt' {
  interface JWT {
    slug: string
    role: UserRole
    jobTitle: string | null
    universityId: string | null
    universitySlug: string | null
    universityName: string | null
    accessToken: string
    accessTokenExpiresAt: string
  }
}
