'use client';

import { useEffect, useState } from 'react';
import { db } from '@/lib/db';

export function ProductImage({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let objectUrl: string | null = null;
    if (src.startsWith('media:')) {
      const id = src.replace('media:', '');
      db.media.get(id).then(m => {
        if (m) {
          objectUrl = URL.createObjectURL(m.blob);
          setUrl(objectUrl);
        }
      });
    } else {
      setUrl(src);
    }
    return () => { if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [src]);

  if (!url) return <div className={`${className} bg-sand/30 flex items-center justify-center`}>📦</div>;
  return <img src={url} alt={alt} className={className} />;
}
