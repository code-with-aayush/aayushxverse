import { auth } from "@/lib/auth";

export default auth(() => {
  // Let NextAuth handle session and redirects automatically.
});

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/book/:path*"],
};
