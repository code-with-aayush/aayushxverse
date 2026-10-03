// d:/Freelance Projects/clg projects/catalog/src/app/logout/page.tsx
import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function LogoutPage() {
  redirect("/signout");
}
