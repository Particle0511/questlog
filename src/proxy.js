import { withAuth } from "next-auth/middleware";


export const proxy = withAuth({
  pages: {
    signIn: "/auth", 
  },
});


export const config = {
  matcher: [
    "/dashboard/:path*",
    "/timeline/:path*",
    "/library/:path*",
    "/memories/:path*",
    "/memory-vault/:path*",
    "/esports-hub/:path*",
    "/esports/:path*",
    "/game/:path*",
    "/settings/:path*",
    "/profile/:path*",
    "/wrapped/:path*"
  ],
};