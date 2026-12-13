import { db, MediaAsset } from './db';

export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
export const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];

export async function uploadImage(file: File, storeId: string): Promise<MediaAsset> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Faqat JPG, PNG, WebP, GIF yoki AVIF yuklash mumkin');
  }
  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error('Rasm hajmi 5MB dan oshmasligi kerak');
  }
  const asset: MediaAsset = {
    id: crypto.randomUUID(),
    storeId,
    blob: file,
    mimeType: file.type,
    size: file.size,
    name: file.name,
    createdAt: Date.now(),
  };
  await db.media.add(asset);
  return asset;
}

export async function getImageUrl(mediaId: string): Promise<string | null> {
  const asset = await db.media.get(mediaId);
  if (!asset) return null;
  return URL.createObjectURL(asset.blob);
}

export async function deleteImage(mediaId: string): Promise<void> {
  await db.media.delete(mediaId);
}

export function createObjectUrl(blob: Blob): string {
  return URL.createObjectURL(blob);
}
