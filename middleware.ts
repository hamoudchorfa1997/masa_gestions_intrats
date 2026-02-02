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

// Protéger toutes les routes sauf /login, /api et les assets
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - login
     * - api
     * - _next/static
     * - _next/image
     * - favicon.ico
     * - images
     */
    "/((?!login|api|_next/static|_next/image|favicon.ico|images).*)",
  ],
};
