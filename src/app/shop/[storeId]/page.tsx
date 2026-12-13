'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Search } from 'lucide-react';
import { db, Product, Store } from '@/lib/db';
import { useCartStore, useFavoritesStore, useCartCount } from '@/lib/store';
import { formatPrice } from '@/lib/utils';
import { getTemplate, Template } from '@/lib/templates';
import { ProductImage } from '@/components/store/ProductImage';
import { CartDrawer } from '@/components/store/CartDrawer';
import { MobileNav } from '@/components/store/MobileNav';
import { toast } from 'sonner';

export default function StorefrontPage() {
  const params = useParams();
  const storeId = params.storeId as string;
  const [store, setStore] = useState<Store | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [template, setTemplate] = useState<Template | null>(null);
  const [cartOpen, setCartOpen] = useState(false);

  const addItem = useCartStore((s) => s.addItem);
  const { toggle, getFavorites } = useFavoritesStore();
  const favorites = getFavorites(storeId);
  const cartCount = useCartCount();

  useEffect(() => {
    if (!storeId) return;
    db.stores.get(storeId).then((s) => {
      setStore(s || null);
      if (s) setTemplate(getTemplate(s.template));
    });
    db.products
      .where('storeId')
      .equals(storeId)
      .and((p) => p.status === 'active')
      .toArray()
      .then(setProducts);
  }, [storeId]);

  const filtered = products.filter((p) =>
    p.name.uz.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddToCart = (p: Product) => {
    addItem({
      storeId,
      productId: p.id,
      name: p.name.uz,
      price: p.price,
      image: p.images[0] || '',
      quantity: 1,
    });
    toast.success('Savatga qo‘shildi');
  };

  if (!store || !template) return <div className="p-8">Yuklanmoqda...</div>;

  const t = template;

  return (
    <div style={{ background: t.bg, color: t.text }} className="min-h-screen pb-20 md:pb-0">
      <nav
        className="sticky top-0 z-50 border-b"
        style={{
          background: t.bg + 'F0',
          borderColor: t.text + '15',
          backdropFilter: 'blur(20px)',
        }}
      >
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link
            href={`/shop/${storeId}`}
            className={`text-xl font-bold ${t.fontHeading === 'serif' ? 'font-serif' : 'font-sans'}`}
            style={{ color: t.primary }}
          >
            {store.name}
          </Link>

          <div className="flex items-center gap-4 text-sm">
            <div
              className="hidden md:flex items-center gap-2 rounded-lg px-3 py-1.5"
              style={{ background: t.secondary + '40' }}
            >
              <Search className="w-4 h-4 opacity-50" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Qidirish..."
                className="bg-transparent outline-none text-sm w-32"
                style={{ color: t.text }}
              />
            </div>

            <Link href={`/shop/${storeId}/favorites`} className="relative">
              <Heart className="w-5 h-5" />
              {favorites.length > 0 && (
                <span
                  className="absolute -top-1 -right-1 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center"
                  style={{ background: t.accent }}
                >
                  {favorites.length}
                </span>
              )}
            </Link>

            <button
              onClick={() => setCartOpen(true)}
              className="relative"
              aria-label="Savatni ochish"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span
                  className="absolute -top-1 -right-1 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center"
                  style={{ background: t.accent }}
                >
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl p-8 mb-8 text-center relative overflow-hidden"
          style={{ background: `linear-gradient(135deg, ${t.secondary}80, ${t.primary}20)` }}
        >
          <h1
            className={`text-4xl md:text-5xl font-bold mb-2 ${t.fontHeading === 'serif' ? 'font-serif' : 'font-sans'}`}
            style={{ color: t.primary }}
          >
            {store.name}
          </h1>
          <p className="opacity-70">{store.description || 'Premium do‘kon'}</p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className={`relative overflow-hidden ${t.cardStyle === 'rounded' ? 'rounded-2xl' : ''} ${t.cardStyle === 'elevated' ? 'rounded-2xl shadow-lg' : ''}`}
              style={{ background: t.bg, border: `1px solid ${t.text}15` }}
            >
              <Link href={`/shop/${storeId}/product/${p.id}`}>
                <div
                  className="aspect-square relative overflow-hidden"
                  style={{ background: t.secondary + '40' }}
                >
                  <ProductImage
                    src={p.images[0]}
                    alt={p.name.uz}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </Link>

              <button
                onClick={() => toggle(storeId, p.id)}
                className="absolute top-3 right-3 p-2 rounded-full"
                style={{ background: t.bg + 'E0' }}
                aria-label="Sevimlilarga"
              >
                <Heart
                  className={`w-4 h-4 ${favorites.includes(p.id) ? 'fill-current' : ''}`}
                  style={{ color: favorites.includes(p.id) ? t.accent : t.text }}
                />
              </button>

              <div className="p-3">
                <h3 className="font-medium text-sm mb-1 truncate">{p.name.uz}</h3>
                <p className="font-semibold tabular text-sm">{formatPrice(p.price)}</p>
                <button
                  onClick={() => handleAddToCart(p)}
                  className="mt-2 w-full rounded-lg py-1.5 text-xs font-medium transition-opacity hover:opacity-80"
                  style={{ background: t.primary, color: t.bg }}
                >
                  Savatga qo‘shish
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-20 opacity-50">
            <p>Mahsulotlar topilmadi</p>
          </div>
        )}
      </div>

      <CartDrawer storeId={storeId} open={cartOpen} onClose={() => setCartOpen(false)} />
      <MobileNav storeId={storeId} onCartClick={() => setCartOpen(true)} />
    </div>
  );
}
