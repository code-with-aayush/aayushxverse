import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { eq } from "drizzle-orm";
import * as schema from "@/db/schema";
import { env } from "@/lib/env";

const sql = neon(env.DATABASE_URL);
const db = drizzle(sql, { schema });

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  adapter: DrizzleAdapter(db) as never,
  secret: env.NEXTAUTH_SECRET,
  providers: [
    Google({
      clientId: env.AUTH_GOOGLE_ID,
      clientSecret: env.AUTH_GOOGLE_SECRET,
    }),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      const email = token.email || user?.email;
      if (email) {
        try {
          const [row] = await db
            .select({ role: schema.users.role })
            .from(schema.users)
            .where(eq(schema.users.email, email))
            .limit(1);
          if (row) token.role = row.role;
        } catch (dbError) {
          console.error("Auth JWT callback: failed to fetch user role from DB:", dbError);
          if (!token.role) token.role = "user";
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        if (token.id) {
          session.user.id = token.id as string;
        } else if (token.sub) {
          session.user.id = token.sub;
        }
        if (token.role) {
          (session.user as { role?: string }).role = token.role as string;
        }
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
    signOut: "/signout",
  },
});
