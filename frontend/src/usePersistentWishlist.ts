
import { useEffect, useState } from "react";

const STORAGE_KEY = "shopjoy-wishlist";

export function usePersistentWishlist() {
  const [wishlist, setWishlist] = useState<number[]>(() => {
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
      localStorage.setItem(STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Wishlist remains usable during the current session.
    }
  }, [wishlist]);

  return [wishlist, setWishlist] as const;
}
