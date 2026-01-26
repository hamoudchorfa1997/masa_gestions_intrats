import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    // Cette fonction sera appelée si l'utilisateur est authentifié
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  },
);

// Protéger toutes les routes sauf /login et les assets
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - login
     * - api/auth
     * - _next/static
     * - _next/image
     * - favicon.ico
     * - images
     */
    "/((?!login|api/auth|_next/static|_next/image|favicon.ico|images).*)",
  ],
};
