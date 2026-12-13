import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem } from './db';

interface CartStore {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'id'>) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, qty: number) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item) => set((state) => {
        const existing = state.items.find(
          (i) => i.productId === item.productId && i.variantId === item.variantId
        );
        if (existing) {
          return {
            items: state.items.map((i) =>
              i === existing ? { ...i, quantity: i.quantity + item.quantity } : i
            ),
          };
        }
        return { items: [...state.items, { ...item, id: crypto.randomUUID() }] };
      }),
      removeItem: (id) => set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
      updateQuantity: (id, qty) => set((state) => ({
        items: state.items.map((i) => (i.id === id ? { ...i, quantity: Math.max(1, qty) } : i)),
      })),
      clearCart: () => set({ items: [] }),
    }),
    { name: 'minishop-cart' }
  )
);

export const useCartTotal = () =>
  useCartStore((s) => s.items.reduce((sum, i) => sum + i.price * i.quantity, 0));

export const useCartCount = () =>
  useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0));

interface AppStore {
  language: 'uz' | 'ru' | 'en';
  setLanguage: (lang: 'uz' | 'ru' | 'en') => void;
  activeStoreId: string | null;
  setActiveStore: (id: string) => void;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set) => ({
      language: 'uz',
      setLanguage: (language) => set({ language }),
      activeStoreId: null,
      setActiveStore: (activeStoreId) => set({ activeStoreId }),
    }),
    { name: 'minishop-app' }
  )
);

interface FavoritesStore {
  favorites: Record<string, string[]>;
  toggle: (storeId: string, productId: string) => void;
  getFavorites: (storeId: string) => string[];
}

export const useFavoritesStore = create<FavoritesStore>()(
  persist(
    (set, get) => ({
      favorites: {},
      toggle: (storeId, productId) => set((state) => {
        const current = state.favorites[storeId] || [];
        const updated = current.includes(productId)
          ? current.filter((id) => id !== productId)
          : [...current, productId];
        return { favorites: { ...state.favorites, [storeId]: updated } };
      }),
      getFavorites: (storeId) => get().favorites[storeId] || [],
    }),
    { name: 'minishop-favorites' }
  )
);

interface AuthStore {
  user: { id: string; email: string; name: string; storeIds: string[] } | null;
  setUser: (user: AuthStore['user']) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
      logout: () => set({ user: null }),
    }),
    { name: 'minishop-auth' }
  )
);
