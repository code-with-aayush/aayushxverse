import { auth } from "@/lib/auth";

export type HeaderUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role: "user" | "admin";
};

/**
 * Shape of the current session that `<Header>` needs.
 *
 * `role` is read off the session user, which NextAuth types as the base user, so
 * the cast is narrowed to just that field and defaults to the least-privileged
 * value. This is display-only: every privileged action still re-checks the role
 * server-side.
 */
export async function getHeaderUser(): Promise<HeaderUser | null> {
  const session = await auth();
  if (!session?.user) return null;

  const { name, email, image } = session.user;
  return { name, email, image, role: (session.user as { role?: "user" | "admin" }).role ?? "user" };
}
