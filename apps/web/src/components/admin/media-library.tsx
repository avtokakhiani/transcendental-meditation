'use client';

import { Check, Copy, LoaderCircle, Upload } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { uploadImage } from './upload-image';
import { primaryButton } from './ui';

interface MediaItem {
  id: string;
  url: string;
  originalName: string;
  byteSize: number;
  contentType?: string;
  imageState?: string | null;
}

export function MediaLibrary({ items, children, filtered = false }: { items: MediaItem[]; children: React.ReactNode; filtered?: boolean }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  async function onFiles(files: FileList | null) {
    if (files === null || files.length === 0) return;
    setUploading(true);
    setError(null);
    try {
      for (const file of Array.from(files)) await uploadImage(file, 'auto');
      router.refresh();
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'ატვირთვა ვერ მოხერხდა');
    } finally {
      setUploading(false);
      if (input.current !== null) input.current.value = '';
    }
  }

  async function copy(item: MediaItem) {
    try {
      await navigator.clipboard.writeText(`![${item.originalName.replace(/\.[^.]+$/, '')}](${item.url})`);
    } catch {
      setError('ბმული ვერ დაკოპირდა. შეამოწმეთ ბრაუზერის ნებართვა.');
      return;
    }
    setError(null);
    setCopied(item.id);
    setTimeout(() => setCopied((value) => (value === item.id ? null : value)), 1500);
  }

  return (
    <div>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-normal text-plum-900">მედია</h1>
          <p className="mt-2 text-sm text-plum-500">ატვირთეთ სურათი და დააკოპირეთ ბმული ტექსტში ჩასასმელად.</p>
        </div>
        <button type="button" onClick={() => input.current?.click()} disabled={uploading} className={primaryButton}>
          {uploading ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <Upload aria-hidden="true" className="size-4" />}
          სურათების ატვირთვა
        </button>
      </header>
      {children}
      <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif,image/tiff,.tif,.tiff" hidden onChange={(event) => onFiles(event.target.files)} />
      {error !== null ? <p className="mt-3 text-sm text-rose-600">{error}</p> : null}

      {items.length === 0 ? (
        <p className="mt-8 rounded-3xl border border-dashed border-cream-300 p-12 text-center text-plum-400">{filtered ? 'შესაბამისი სურათები ვერ მოიძებნა.' : 'სურათები ჯერ არ არის.'}</p>
      ) : (
        <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <li key={item.id} className="overflow-hidden rounded-2xl border border-cream-300 bg-cream-50">
              <img src={item.url} alt="" loading="lazy" className="aspect-[4/3] w-full bg-white object-contain" />
              <div className="flex items-center gap-2 p-3">
                <div className="min-w-0 flex-1"><p className="text-xs leading-5 text-plum-600 [overflow-wrap:anywhere]" title={item.originalName}>{item.originalName}</p>
                  <p className="mt-1 truncate text-xs text-plum-400">{item.contentType} · {Math.max(1, Math.round(item.byteSize / 1024))} KB</p>
                  {item.imageState && item.imageState !== 'ready' ? <p className="mt-1 text-xs text-plum-500">{item.imageState === 'edge' ? 'ორიგინალი შენახულია; ვებვერსია იქმნება Cloudflare-ზე.' : item.imageState === 'failed' ? 'ვებვერსია ვერ შეიქმნა; ორიგინალი შენახულია.' : 'ორიგინალი შენახულია; ვებვერსია მზადდება.'}</p> : null}
                  <a href={`/api/admin/media/${item.id}/original`} className="mt-2 inline-block text-xs text-plum-700 underline">ორიგინალის ჩამოტვირთვა</a>
                  {item.imageState !== 'ready' && item.imageState !== 'edge' ? <button type="button" disabled={uploading} className="mt-2 block text-xs text-plum-700 underline" onClick={async () => {
                    setUploading(true); setError(null);
                    try { const result = await fetch(`/api/admin/media/${item.id}/process`, { method: 'POST' }); if (!result.ok) throw new Error((await result.json()).error); router.refresh(); }
                    catch (error) { setError(error instanceof Error ? error.message : 'დამუშავება ვერ მოხერხდა'); }
                    finally { setUploading(false); }
                  }}>{item.imageState ? 'ხელახლა დამუშავება' : 'ოპტიმიზაცია'}</button> : null}
                </div>
                <button
                  type="button"
                  onClick={() => copy(item)}
                  disabled={Boolean(item.imageState && item.imageState !== 'ready' && item.imageState !== 'edge')}
                  title="Markdown ბმულის კოპირება"
                  aria-label={`Markdown ბმულის კოპირება: ${item.originalName}`}
                  className="grid size-8 shrink-0 place-items-center rounded-lg text-plum-500 hover:bg-cream-200 hover:text-plum-900"
                >
                  {copied === item.id ? <Check aria-hidden="true" className="size-4 text-emerald-600" /> : <Copy aria-hidden="true" className="size-4" />}
                </button>
              </div>
              <p role="status" className="text-xs font-medium text-emerald-800">
                {copied === item.id && <span className="block px-3 pb-3">ბმული დაკოპირდა</span>}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
