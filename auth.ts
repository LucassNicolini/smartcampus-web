import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import { z } from 'zod'
import { SERVER_API_URL } from '@/lib/api-client'
import type { UserRole } from '@/lib/types'

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
})

type LoginResponse = {
  token: string
  expiresAt: string
  user: {
    id: string
    slug: string
    name: string
    email: string
    role: UserRole
    avatarUrl: string | null
    jobTitle: string | null
  }
  university: { id: string; slug: string; name: string; primaryColor: string } | null
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: 'jwt', maxAge: 60 * 60 * 24 * 7 },
  pages: { signIn: '/login', error: '/login' },
  providers: [
    Credentials({
      credentials: {
        email: { label: 'E-mail', type: 'email' },
        password: { label: 'Senha', type: 'password' },
      },
      authorize: async (raw) => {
        const parsed = credentialsSchema.safeParse(raw)

        if (!parsed.success) return null

        const response = await fetch(`${SERVER_API_URL}/auth/login`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(parsed.data),
          cache: 'no-store',
        })

        if (!response.ok) return null

        const payload = (await response.json()) as LoginResponse

        return {
          id: payload.user.id,
          name: payload.user.name,
          email: payload.user.email,
          image: payload.user.avatarUrl,
          slug: payload.user.slug,
          role: payload.user.role,
          jobTitle: payload.user.jobTitle,
          universityId: payload.university?.id ?? null,
          universitySlug: payload.university?.slug ?? null,
          universityName: payload.university?.name ?? null,
          accessToken: payload.token,
          accessTokenExpiresAt: payload.expiresAt,
        }
      },
    }),
  ],
  callbacks: {
    jwt: ({ token, user }) => {
      if (user) {
        token.role = user.role
        token.slug = user.slug
        token.jobTitle = user.jobTitle
        token.universityId = user.universityId
        token.universitySlug = user.universitySlug
        token.universityName = user.universityName
        token.accessToken = user.accessToken
        token.accessTokenExpiresAt = user.accessTokenExpiresAt

        return token
      }

      const expiresAt = token.accessTokenExpiresAt
        ? new Date(token.accessTokenExpiresAt).getTime()
        : 0

      if (!expiresAt || Date.now() >= expiresAt) return null

      return token
    },
    session: ({ session, token }) => {
      session.accessToken = token.accessToken
      session.accessTokenExpiresAt = token.accessTokenExpiresAt
      session.expires = new Date(token.accessTokenExpiresAt).toISOString() as typeof session.expires
      session.user.id = token.sub ?? session.user.id
      session.user.role = token.role
      session.user.slug = token.slug
      session.user.jobTitle = token.jobTitle
      session.user.universityId = token.universityId
      session.user.universitySlug = token.universitySlug
      session.user.universityName = token.universityName

      return session
    },
  },
})
