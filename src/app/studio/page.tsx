'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Plus, Store, ArrowRight, Trash2, LogOut, User } from 'lucide-react';
import { db, Store as StoreType } from '@/lib/db';
import { useAuthStore } from '@/lib/store';
import { getUserStores } from '@/lib/auth';
import { toast } from 'sonner';

export default function StudioPage() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [stores, setStores] = useState<StoreType[]>([]);

  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    load();
  }, [user]);

  const load = async () => {
    if (!user) return;
    const list = await getUserStores(user.id);
    setStores(list);
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    if (!confirm('Do‘konni o‘chirishni tasdiqlaysizmi?')) return;
    await db.stores.delete(id);
    await db.products.where('storeId').equals(id).delete();
    const u = await db.users.get(user!.id);
    if (u) await db.users.update(user!.id, { storeIds: u.storeIds.filter(s => s !== id) });
    toast.success('O‘chirildi');
    load();
  };

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  if (!user) return null;

  return (
    <main className="min-h-screen relative overflow-hidden p-6">
      <div className="absolute inset-0 pointer-events-none">
        <div className="liquid-bubble w-72 h-72 top-10 right-10 opacity-20" />
        <div className="liquid-bubble w-96 h-96 bottom-10 left-10 opacity-15" style={{ animationDelay: '3s' }} />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-serif text-4xl font-bold">Commerce Studio</h1>
            <p className="text-sm text-obsidian/60 mt-1 flex items-center gap-2">
              <User className="w-3 h-3" /> {user.name} ({user.email})
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/" className="glass rounded-lg px-4 py-2 text-sm">Bosh sahifa</Link>
            <button onClick={handleLogout} className="glass rounded-lg px-3 py-2 text-sm flex items-center gap-1">
              <LogOut className="w-4 h-4" /> Chiqish
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Link href="/studio/new">
            <motion.div whileHover={{ scale: 1.02 }} className="glass-card rounded-2xl p-8 flex flex-col items-center justify-center min-h-[200px] cursor-pointer border-dashed border-2 border-olive/50">
              <Plus className="w-10 h-10 mb-3 text-olive" />
              <p className="font-semibold">Yangi do‘kon yaratish</p>
            </motion.div>
          </Link>

          {stores.map((store) => (
            <Link key={store.id} href={`/studio/${store.id}`}>
              <motion.div whileHover={{ scale: 1.02 }} className="glass-card rounded-2xl p-6 cursor-pointer relative group">
                <div className="w-12 h-12 rounded-xl bg-clay/20 flex items-center justify-center mb-4">
                  <Store className="w-6 h-6 text-clay" />
                </div>
                <h3 className="font-semibold text-lg">{store.name}</h3>
                <p className="text-sm text-obsidian/60 mt-1">{store.slug}</p>
                <div className="flex items-center gap-2 mt-4 text-sm text-olive">
                  <span>Boshqarish</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
                <button onClick={(e) => handleDelete(store.id, e)} className="absolute top-4 right-4 p-2 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-clay/20 transition-all">
                  <Trash2 className="w-4 h-4 text-clay" />
                </button>
              </motion.div>
            </Link>
          ))}
        </div>

        {stores.length === 0 && (
          <div className="text-center py-20 text-obsidian/50">
            <p>Hali do‘koningiz yo‘q. Birinchisini yarating!</p>
          </div>
        )}
      </div>
    </main>
  );
}
