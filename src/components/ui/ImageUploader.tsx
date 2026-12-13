'use client';

import { useRef, useState } from 'react';
import { Upload, X, Loader2 } from 'lucide-react';
import { uploadImage, deleteImage, createObjectUrl } from '@/lib/media';
import { toast } from 'sonner';

interface Props {
  storeId: string;
  onUploaded: (mediaId: string) => void;
  onRemoved?: (mediaId: string) => void;
  existingIds?: string[];
  multiple?: boolean;
}

export function ImageUploader({ storeId, onUploaded, onRemoved, existingIds = [], multiple }: Props) {
  const [uploading, setUploading] = useState(false);
  const [previews, setPreviews] = useState<{ id: string; url: string }[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const asset = await uploadImage(file, storeId);
        const url = createObjectUrl(asset.blob);
        setPreviews(prev => [...prev, { id: asset.id, url }]);
        onUploaded(asset.id);
      }
      toast.success(`${files.length} rasm yuklandi`);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const remove = async (id: string) => {
    await deleteImage(id);
    setPreviews(prev => prev.filter(p => p.id !== id));
    onRemoved?.(id);
  };

  return (
    <div>
      <div
        onClick={() => inputRef.current?.click()}
        onDrop={(e) => { e.preventDefault(); handleFiles(e.dataTransfer.files); }}
        onDragOver={(e) => e.preventDefault()}
        className="glass rounded-xl border-2 border-dashed border-olive/40 p-6 text-center cursor-pointer hover:bg-white/10 transition-colors"
      >
        {uploading ? (
          <Loader2 className="w-6 h-6 mx-auto animate-spin" />
        ) : (
          <>
            <Upload className="w-6 h-6 mx-auto mb-2 text-olive" />
            <p className="text-sm">Rasm yuklash uchun bosing yoki sudrab tashlang</p>
            <p className="text-xs text-obsidian/50 mt-1">JPG, PNG, WebP, AVIF • 5MB gacha</p>
          </>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple={multiple}
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />
      </div>
      {previews.length > 0 && (
        <div className="grid grid-cols-4 gap-2 mt-2">
          {previews.map(p => (
            <div key={p.id} className="relative group aspect-square rounded-lg overflow-hidden">
              <img src={p.url} alt="" className="w-full h-full object-cover" />
              <button
                onClick={() => remove(p.id)}
                className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
