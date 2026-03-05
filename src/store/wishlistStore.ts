import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface WishlistState {
  items:  string[];
  toggle: (id: string) => void;
  has:    (id: string) => boolean;
  count:  () => number;
  clear:  () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],

      toggle: (id) =>
        set((s) => ({
          items: s.items.includes(id)
            ? s.items.filter((i) => i !== id)
            : [...s.items, id],
        })),

      has:   (id) => get().items.includes(id),
      count: ()   => get().items.length,
      clear: ()   => set({ items: [] }),
    }),
    {
      name:    "wazirent-wishlist",
      storage: createJSONStorage(() =>
        typeof window !== "undefined"
          ? localStorage
          : { getItem: () => null, setItem: () => {}, removeItem: () => {} }
      ),
    }
  )
);

