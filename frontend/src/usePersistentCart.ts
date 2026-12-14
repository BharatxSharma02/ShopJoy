
import { useEffect, useState } from "react";

const STORAGE_KEY = "shopjoy-shopping-bag";

export function usePersistentCart() {
  const [cart, setCart] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (!saved) return [];

      const parsed: unknown = JSON.parse(saved);

      if (!Array.isArray(parsed)) return [];

      return parsed.filter(
        (id): id is number =>
          typeof id === "number" && Number.isInteger(id)
      );
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Cart remains usable for the current session.
    }
  }, [cart]);

  return [cart, setCart] as const;
}
