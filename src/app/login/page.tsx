'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ShoppingBag, Mail, Lock } from 'lucide-react';
import { login } from '@/lib/auth';
import { useAuthStore } from '@/lib/store';
import { toast } from 'sonner';

export default function LoginPage() {
  const router = useRouter();
  const setUser = useAuthStore(s => s.setUser);
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      setUser(user);
      toast.success('Xush kelibsiz!');
      router.push('/studio');
    } catch (err: any) {
      toast.error(err.message);
    } finally { setLoading(false); }
  };

  return (
    <main className="min-h-screen relative overflow-hidden flex items-center justify-center p-6">
      <div className="absolute inset-0 pointer-events-none">
        <div className="liquid-bubble w-96 h-96 top-20 right-10 opacity-30" />
        <div className="liquid-bubble w-64 h-64 bottom-20 left-10 opacity-25 liquid-bubble-clay" style={{ animationDelay: '3s' }} />
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 glass-strong rounded-3xl p-8 w-full max-w-md">
        <Link href="/" className="flex items-center gap-2 mb-6 justify-center">
          <div className="w-10 h-10 rounded-xl bg-obsidian flex items-center justify-center">
            <ShoppingBag className="w-5 h-5 text-ivory" />
          </div>
          <span className="font-serif text-2xl font-bold">MiniShop</span>
        </Link>
        <h1 className="font-serif text-2xl font-bold text-center mb-6">Kirish</h1>

        <form onSubmit={submit} className="space-y-3">
          <div className="glass rounded-lg px-3 py-2 flex items-center gap-2">
            <Mail className="w-4 h-4 opacity-50" />
            <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="Email" required className="flex-1 bg-transparent text-sm outline-none" />
          </div>
          <div className="glass rounded-lg px-3 py-2 flex items-center gap-2">
            <Lock className="w-4 h-4 opacity-50" />
            <input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} placeholder="Parol" required className="flex-1 bg-transparent text-sm outline-none" />
          </div>
          <button disabled={loading} className="w-full glass-strong rounded-xl py-3 font-semibold disabled:opacity-50">
            {loading ? 'Kirilmoqda...' : 'Kirish'}
          </button>
        </form>

        <p className="text-center text-sm mt-4 text-obsidian/60">
          Hisobingiz yo‘qmi? <Link href="/register" className="text-clay font-medium">Ro‘yxatdan o‘tish</Link>
        </p>
      </motion.div>
    </main>
  );
}
