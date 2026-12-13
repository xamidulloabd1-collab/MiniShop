'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { db, Store } from '@/lib/db';
import { slugify } from '@/lib/utils';
import { toast } from 'sonner';
import { useAuthStore } from '@/lib/store';
import { addStoreToUser } from '@/lib/auth';

const templates = ['maison', 'circuit', 'bloom', 'habitat', 'market', 'atelier'];
const categories = ['Fashion', 'Electronics', 'Cosmetics', 'Home', 'Grocery', 'Accessories'];

export default function NewStorePage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [category, setCategory] = useState(categories[0]);
  const [template, setTemplate] = useState(templates[0]);
  const [language, setLanguage] = useState<'uz' | 'ru' | 'en'>('uz');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { toast.error('Do‘kon nomini kiriting'); return; }
    const store: Store = {
      id: crypto.randomUUID(),
      name: name.trim(),
      slug: slugify(name),
      description: '',
      category,
      logo: '',
      currency: 'UZS',
      language,
      template,
      theme: { primary: '#B8C9A3', secondary: '#D6C5AD', accent: '#C65D3B' },
      createdAt: Date.now(),
      updatedAt: Date.now(),
      status: 'draft',
    };
    await db.stores.add(store);
    const currentUser = useAuthStore.getState().user;
    if (currentUser) await addStoreToUser(currentUser.id, store.id);
    toast.success('Do‘kon yaratildi!');
    router.push(`/studio/${store.id}`);
  };

  return (
    <main className="min-h-screen relative overflow-hidden p-6">
      <div className="absolute inset-0 pointer-events-none">
        <div className="liquid-bubble w-72 h-72 top-20 right-20 opacity-25" />
      </div>
      <div className="relative z-10 max-w-2xl mx-auto pt-12">
        <h1 className="font-serif text-4xl font-bold mb-8">Yangi do‘kon</h1>
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit}
          className="glass-card rounded-2xl p-8 space-y-6"
        >
          <div>
            <label className="block text-sm font-medium mb-2">Do‘kon nomi</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full glass rounded-lg px-4 py-3 bg-transparent"
              placeholder="Masalan: Maison Studio"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Kategoriya</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full glass rounded-lg px-4 py-3 bg-transparent">
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Shablon</label>
            <div className="grid grid-cols-3 gap-2">
              {templates.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTemplate(t)}
                  className={`glass rounded-lg p-3 text-sm capitalize transition-all ${template === t ? 'ring-2 ring-clay' : ''}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Til</label>
            <select value={language} onChange={(e) => setLanguage(e.target.value as any)} className="w-full glass rounded-lg px-4 py-3 bg-transparent">
              <option value="uz">O‘zbekcha</option>
              <option value="ru">Русский</option>
              <option value="en">English</option>
            </select>
          </div>

          <button type="submit" className="w-full glass-strong rounded-xl py-3 font-semibold hover:scale-[1.02] transition-transform">
            Do‘kon yaratish
          </button>
        </motion.form>
      </div>
    </main>
  );
}
