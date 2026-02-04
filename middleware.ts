import { withAuth } from "next-auth/middleware";

export default withAuth(
  function middleware(req) {
    // Cette fonction sera appelée si l'utilisateur est authentifié
    return;
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
    pages: {
      signIn: "/auth/login",
    },
  },
);

// Protéger toutes les routes sauf /login, /password-reset, /reset-password et les assets
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - login
     * - password-reset
     * - reset-password
     * - api/auth
     * - api/utilisateurs/verify-reset-token
     * - api/utilisateurs/request-password-reset
     * - _next/static
     * - _next/image
     * - favicon.ico
     * - images
     */
    "/((?!login|password-reset|reset-password|api/auth|api/utilisateurs/verify-reset-token|api/utilisateurs/request-password-reset|_next/static|_next/image|favicon.ico|images).*)",
  ],
};
