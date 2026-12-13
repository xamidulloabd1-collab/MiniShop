'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Search, Heart, ShoppingBag, User } from 'lucide-react';
import { useCartCount, useFavoritesStore } from '@/lib/store';

export function MobileNav({ storeId, onCartClick }: { storeId: string; onCartClick: () => void }) {
  const pathname = usePathname();
  const cartCount = useCartCount();
  const { getFavorites } = useFavoritesStore();
  const favorites = getFavorites(storeId);

  const items = [
    { href: `/shop/${storeId}`, icon: Home, label: 'Bosh' },
    { href: `/shop/${storeId}/catalog`, icon: Search, label: 'Katalog' },
    { href: `/shop/${storeId}/favorites`, icon: Heart, label: 'Sevimli', badge: favorites.length },
    { href: '#cart', icon: ShoppingBag, label: 'Savat', badge: cartCount, onClick: onCartClick },
    { href: `/shop/${storeId}/profile`, icon: User, label: 'Profil' },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 glass border-t border-white/20">
      <div className="flex justify-around items-center h-16">
        {items.map(item => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          const Comp = item.onClick ? 'button' : Link;
          return (
            <Comp
              key={item.label}
              href={item.href as any}
              onClick={item.onClick}
              className={`flex flex-col items-center gap-1 px-3 py-2 relative ${isActive ? 'text-clay' : 'text-obsidian/60 dark:text-ivory/60'}`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs">{item.label}</span>
              {item.badge ? (
                <span className="absolute top-1 right-1 bg-clay text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">{item.badge}</span>
              ) : null}
            </Comp>
          );
        })}
      </div>
    </nav>
  );
}
