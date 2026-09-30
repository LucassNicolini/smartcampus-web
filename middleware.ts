import { NextResponse } from 'next/server'
import { auth } from '@/auth'

const publicRoutes = ['/login', '/map', '/public', '/project-template']

function isPublic(pathname: string): boolean {
  return publicRoutes.some((route) => pathname === route || pathname.startsWith(`${route}/`))
}

export default auth((request) => {
  const { pathname, search } = request.nextUrl
  const isLoggedIn = Boolean(request.auth)

  if (isPublic(pathname)) {
    if (isLoggedIn && pathname === '/login') {
      return NextResponse.redirect(new URL('/', request.nextUrl))
    }

    return NextResponse.next()
  }

  if (!isLoggedIn) {
    const url = new URL('/login', request.nextUrl)
    url.searchParams.set('callbackUrl', `${pathname}${search}`)

    return NextResponse.redirect(url)
  }

  return NextResponse.next()
})

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|css|js|map|txt|xml|json|woff|woff2)$).*)',
  ],
}
