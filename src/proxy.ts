import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import * as jose from 'jose';

const SECRET_KEY = new TextEncoder().encode(
  process.env.JWT_SECRET || 'government-polytechnic-tamil-nadu-secret-2026'
);

const SESSION_COOKIE_NAME = 'portal_session';

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const cookie = request.cookies.get(SESSION_COOKIE_NAME);

  // Allow static files, api routes, and favicon to bypass
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname === '/favicon.ico'
  ) {
    return NextResponse.next();
  }

  let session: { username: string; role: string } | null = null;

  if (cookie) {
    try {
      const { payload } = await jose.jwtVerify(cookie.value, SECRET_KEY);
      session = payload as { username: string; role: string };
    } catch {
      // Clear invalid cookie by creating a response and deleting it
      if (pathname !== '/login') {
        const response = NextResponse.redirect(new URL('/login', request.url));
        response.cookies.delete(SESSION_COOKIE_NAME);
        return response;
      }
    }
  }

  // Redirect unauthenticated requests to login
  const protectedRoutes = ['/admin', '/faculty', '/student'];
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));

  if (isProtectedRoute && !session) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // If logged in, block login page and route appropriately
  if (pathname === '/login' && session) {
    return NextResponse.redirect(new URL(`/${session.role}`, request.url));
  }

  // Role based authorization check
  if (session) {
    if (pathname.startsWith('/admin') && session.role !== 'admin') {
      return NextResponse.redirect(new URL(`/${session.role}`, request.url));
    }
    if (pathname.startsWith('/faculty') && session.role !== 'faculty') {
      return NextResponse.redirect(new URL(`/${session.role}`, request.url));
    }
    if (pathname.startsWith('/student') && session.role !== 'student') {
      return NextResponse.redirect(new URL(`/${session.role}`, request.url));
    }
  }

  // If visiting the root '/', redirect depending on authentication state
  if (pathname === '/') {
    if (session) {
      return NextResponse.redirect(new URL(`/${session.role}`, request.url));
    } else {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
