import { withAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const isAuth = !!token
    const isAuthPage = req.nextUrl.pathname.startsWith("/login")
    const isApiAuthRoute = req.nextUrl.pathname.startsWith("/api/auth")
    
    // Allow API auth routes
    if (isApiAuthRoute) {
      return null
    }

    // Redirect to login if not authenticated and not on auth page
    if (!isAuth && !isAuthPage) {
      let from = req.nextUrl.pathname
      if (req.nextUrl.search) {
        from += req.nextUrl.search
      }

      return NextResponse.redirect(
        new URL(`/login?from=${encodeURIComponent(from)}`, req.url)
      )
    }

    // Redirect to dashboard if authenticated and on auth page
    if (isAuth && isAuthPage) {
      return NextResponse.redirect(new URL("/", req.url))
    }

    // Role-based route protection
    if (isAuth && token) {
      const { role } = token as any
      const pathname = req.nextUrl.pathname

      // Admin-only routes
      if (pathname.startsWith("/admin") && role !== "ADMIN") {
        return NextResponse.redirect(new URL("/", req.url))
      }

      // Supervisor and Admin routes
      if (
        (pathname.startsWith("/approvals") || pathname.startsWith("/reports")) &&
        !["SUPERVISOR", "ADMIN"].includes(role)
      ) {
        return NextResponse.redirect(new URL("/", req.url))
      }
    }

    return null
  },
  {
    callbacks: {
      authorized: () => true, // Let the middleware handle authorization
    },
  }
)

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api/auth (NextAuth API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    "/((?!api/auth|_next/static|_next/image|favicon.ico|public).*)",
  ],
}