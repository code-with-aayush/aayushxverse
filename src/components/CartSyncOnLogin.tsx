"use client";

/**
 * CartSyncOnLogin - renders nothing, silently syncs DB cart → localStorage on mount.
 * Placed in the Header for logged-in users. When a user logs in on phone and had
 * previously added items on desktop, those items flow back via /api/cart GET.
 */

import { useEffect } from "react";

type DBCartItem = {
  id: string;
  projectId: string;
  projectSlug: string;
  projectName: string;
  package: string;
};

type LocalCartItem = {
  projectId: string;
  projectSlug: string;
  projectName: string;
  package: "basic" | "complete" | "complete_call";
};

export function CartSyncOnLogin() {
  useEffect(() => {
    async function sync() {
      try {
        const res = await fetch("/api/cart");
        if (!res.ok) return;
        const { items }: { items: DBCartItem[] } = await res.json();
        if (!items || items.length === 0) return;

        // Merge DB cart with localStorage (DB wins for shared projects)
        const storedRaw =
          localStorage.getItem("aayushxverse_cart") ||
          localStorage.getItem("devprojects_cart");
        let localCart: LocalCartItem[] = [];
        if (storedRaw) {
          const parsed: unknown = JSON.parse(storedRaw);
          if (Array.isArray(parsed)) localCart = parsed as LocalCartItem[];
        }

        let changed = false;
        for (const dbItem of items) {
          const exists = localCart.find((l) => l.projectId === dbItem.projectId);
          if (!exists) {
            localCart.push({
              projectId: dbItem.projectId,
              projectSlug: dbItem.projectSlug,
              projectName: dbItem.projectName,
              package: dbItem.package as "basic" | "complete" | "complete_call",
            });
            changed = true;
          }
        }

        if (changed) {
          localStorage.setItem("aayushxverse_cart", JSON.stringify(localCart));
          localStorage.removeItem("devprojects_cart");
          window.dispatchEvent(new Event("cart-updated"));
        }
      } catch {
        // silently ignore - cart sync is best-effort
      }
    }

    sync();
  }, []);

  return null;
}
