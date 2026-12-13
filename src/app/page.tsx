'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, ShoppingBag, Palette, BarChart3, Sparkles, Shield, Zap } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { Logo } from '@/components/brand/Logo';

const translations = {
  uz: {
    heroTitle: "O‘z internet-do‘koningizni bugun yarating.",
    heroSubtitle: "O‘z do‘koningiz. O‘z brendingiz. Yangi imkoniyatlar.",
    cta: "Boshlash",
    demo: "Demo ko‘rish",
    featuresTitle: "Barchasi bitta platformada",
    features: [
      { title: "Vizual dizayner", desc: "Do‘koningizni sudrab tashlash orqali sozlang." },
      { title: "Mahsulot boshqaruvi", desc: "Mahsulotlar, variantlar va zaxiralarni boshqaring." },
      { title: "Analitika", desc: "Savdo va buyurtmalar bo‘yicha hisobotlar." },
      { title: "Premium shablonlar", desc: "12 ta tayyor dizayn shabloni." },
      { title: "Xavfsiz saqlash", desc: "Barcha ma'lumotlar brauzeringizda saqlanadi." },
      { title: "Tez ishga tushirish", desc: "Bir necha daqiqada do‘kon oching." },
    ],
  },
  ru: {
    heroTitle: "Создайте свой интернет-магазин сегодня.",
    heroSubtitle: "Ваш магазин. Ваш бренд. Новые возможности.",
    cta: "Начать",
    demo: "Демо",
    featuresTitle: "Всё на одной платформе",
    features: [
      { title: "Визуальный редактор", desc: "Настройте магазин перетаскиванием." },
      { title: "Управление товарами", desc: "Управляйте товарами и запасами." },
      { title: "Аналитика", desc: "Отчёты по продажам." },
      { title: "Премиум-шаблоны", desc: "12 готовых дизайнов." },
      { title: "Безопасное хранение", desc: "Данные в вашем браузере." },
      { title: "Быстрый запуск", desc: "Откройте магазин за минуты." },
    ],
  },
  en: {
    heroTitle: "Create your own online store today.",
    heroSubtitle: "Your store. Your brand. New opportunities.",
    cta: "Get Started",
    demo: "Demo",
    featuresTitle: "Everything in one platform",
    features: [
      { title: "Visual Designer", desc: "Customize with drag and drop." },
      { title: "Product Management", desc: "Manage products and inventory." },
      { title: "Analytics", desc: "Sales and order reports." },
      { title: "Premium Templates", desc: "12 ready-made designs." },
      { title: "Secure Storage", desc: "Data stays in your browser." },
      { title: "Fast Launch", desc: "Open your store in minutes." },
    ],
  },
};

const icons = [Palette, ShoppingBag, BarChart3, Sparkles, Shield, Zap];

export default function LandingPage() {
  const { language, setLanguage } = useAppStore();
  const t = translations[language];

  return (
    <main className="min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="liquid-bubble w-96 h-96 top-20 left-10 opacity-40" />
        <div className="liquid-bubble w-64 h-64 top-1/2 right-20 opacity-30 liquid-bubble-clay" style={{ animationDelay: '2s' }} />
        <div className="liquid-bubble w-80 h-80 bottom-10 left-1/3 opacity-35" style={{ animationDelay: '4s' }} />
      </div>

      <nav className="relative z-10 flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-obsidian dark:bg-ivory flex items-center justify-center shadow-lg">
            <ShoppingBag className="w-5 h-5 text-ivory dark:text-obsidian" />
          </div>
          <span className="font-serif text-xl font-bold">MiniShop</span>
        </Link>
        <div className="flex items-center gap-3">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as 'uz' | 'ru' | 'en')}
            className="glass rounded-lg px-3 py-1.5 text-sm bg-transparent cursor-pointer"
          >
            <option value="uz">O‘zbekcha</option>
            <option value="ru">Русский</option>
            <option value="en">English</option>
          </select>
          <Link href="/studio" className="glass rounded-lg px-4 py-2 text-sm font-medium hover:bg-white/20 transition-colors">
            Studio
          </Link>
        </div>
      </nav>

      <section className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-32">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center max-w-4xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 text-sm mb-6">
            <Sparkles className="w-4 h-4 text-clay" />
            <span>Liquid Glass Edition</span>
          </div>
          <h1 className="font-serif text-5xl md:text-7xl font-bold leading-tight mb-6">
            {t.heroTitle}
          </h1>
          <p className="text-xl md:text-2xl text-obsidian/70 dark:text-ivory/70 mb-10">
            {t.heroSubtitle}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/studio"
              className="glass-strong inline-flex items-center gap-2 px-8 py-4 rounded-xl font-semibold text-lg hover:scale-105 transition-transform"
            >
              {t.cta} <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/demo"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-semibold text-lg border border-obsidian/20 dark:border-ivory/20 hover:bg-white/10 transition-colors"
            >
              {t.demo} <Sparkles className="w-5 h-5" />
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="mt-20 glass-strong rounded-3xl p-4 max-w-5xl mx-auto"
        >
          <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-sand/40 via-olive/20 to-clay/10 aspect-video flex items-center justify-center relative">
            <div className="liquid-bubble w-32 h-32 top-10 left-10 opacity-60" />
            <div className="liquid-bubble w-24 h-24 bottom-10 right-10 opacity-50 liquid-bubble-clay" style={{ animationDelay: '1s' }} />
            <div className="text-center relative z-10">
              <ShoppingBag className="w-16 h-16 mx-auto mb-4 text-obsidian/40" />
              <p className="text-obsidian/60 font-medium">Storefront Preview</p>
            </div>
          </div>
        </motion.div>
      </section>

      <section className="relative z-10 max-w-7xl mx-auto px-6 pb-32">
        <h2 className="font-serif text-4xl font-bold text-center mb-16">{t.featuresTitle}</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {t.features.map((feature, i) => {
            const Icon = icons[i];
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                viewport={{ once: true }}
                className="glass-card rounded-2xl p-6 hover:scale-[1.02] transition-transform"
              >
                <div className="w-12 h-12 rounded-xl bg-olive/30 flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-obsidian/60 dark:text-ivory/60 text-sm">{feature.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/10 py-8 text-center text-sm text-obsidian/60 dark:text-ivory/60">
        © 2026 MiniShop. O‘z do‘koningiz. O‘z brendingiz.
      </footer>
    </main>
  );
}
