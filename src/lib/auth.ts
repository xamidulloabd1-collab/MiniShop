import bcrypt from 'bcryptjs';
import { db } from './db';
import type { User } from './db';

export type { User };

export async function register(email: string, password: string, name: string) {
  if (password.length < 6) throw new Error('Parol kamida 6 ta belgi bo‘lishi kerak');
  const existing = await db.users.where('email').equals(email.toLowerCase()).first();
  if (existing) throw new Error('Bu email allaqachon ro‘yxatdan o‘tgan');
  const hash = await bcrypt.hash(password, 10);
  const user: User = {
    id: crypto.randomUUID(),
    email: email.toLowerCase(),
    passwordHash: hash,
    name,
    storeIds: [],
    createdAt: Date.now(),
  };
  await db.users.add(user);
  return { id: user.id, email: user.email, name: user.name, storeIds: user.storeIds };
}

export async function login(email: string, password: string) {
  const user = await db.users.where('email').equals(email.toLowerCase()).first();
  if (!user) throw new Error('Email yoki parol noto‘g‘ri');
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) throw new Error('Email yoki parol noto‘g‘ri');
  return { id: user.id, email: user.email, name: user.name, storeIds: user.storeIds };
}

export async function addStoreToUser(userId: string, storeId: string) {
  const user = await db.users.get(userId);
  if (!user) return;
  await db.users.update(userId, { storeIds: [...user.storeIds, storeId] });
}

export async function getUserStores(userId: string) {
  const user = await db.users.get(userId);
  if (!user) return [];
  return db.stores.where('id').anyOf(user.storeIds).toArray();
}
