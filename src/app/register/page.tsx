'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ShoppingBag, Mail, Lock, User } from 'lucide-react';
import { register } from '@/lib/auth';
import { useAuthStore } from '@/lib/store';
import { toast } from 'sonner';

export default function RegisterPage() {
  const router = useRouter();
  const setUser = useAuthStore(s => s.setUser);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await register(form.email, form.password, form.name);
      setUser({ ...user, storeIds: [] });
      toast.success('Muvaffaqiyatli ro‘yxatdan o‘tdingiz!');
      router.push('/studio');
    } catch (err: any) {
      toast.error(err.message);
    } finally { setLoading(false); }
  };

  return (
    <main className="min-h-screen relative overflow-hidden flex items-center justify-center p-6">
      <div className="absolute inset-0 pointer-events-none">
        <div className="liquid-bubble w-96 h-96 top-10 left-10 opacity-30" />
        <div className="liquid-bubble w-72 h-72 bottom-10 right-10 opacity-25 liquid-bubble-clay" style={{ animationDelay: '2s' }} />
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 glass-strong rounded-3xl p-8 w-full max-w-md">
        <Link href="/" className="flex items-center gap-2 mb-6 justify-center">
          <div className="w-10 h-10 rounded-xl bg-obsidian flex items-center justify-center">
            <ShoppingBag className="w-5 h-5 text-ivory" />
          </div>
          <span className="font-serif text-2xl font-bold">MiniShop</span>
        </Link>
        <h1 className="font-serif text-2xl font-bold text-center mb-6">Ro‘yxatdan o‘tish</h1>

        <form onSubmit={submit} className="space-y-3">
          <div className="glass rounded-lg px-3 py-2 flex items-center gap-2">
            <User className="w-4 h-4 opacity-50" />
            <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Ismingiz" required className="flex-1 bg-transparent text-sm outline-none" />
          </div>
          <div className="glass rounded-lg px-3 py-2 flex items-center gap-2">
            <Mail className="w-4 h-4 opacity-50" />
            <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="Email" required className="flex-1 bg-transparent text-sm outline-none" />
          </div>
          <div className="glass rounded-lg px-3 py-2 flex items-center gap-2">
            <Lock className="w-4 h-4 opacity-50" />
            <input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} placeholder="Parol (kamida 6 ta belgi)" required minLength={6} className="flex-1 bg-transparent text-sm outline-none" />
          </div>
          <button disabled={loading} className="w-full glass-strong rounded-xl py-3 font-semibold disabled:opacity-50">
            {loading ? 'Yaratilmoqda...' : 'Ro‘yxatdan o‘tish'}
          </button>
        </form>

        <p className="text-center text-sm mt-4 text-obsidian/60">
          Hisobingiz bormi? <Link href="/login" className="text-clay font-medium">Kirish</Link>
        </p>
      </motion.div>
    </main>
  );
}
