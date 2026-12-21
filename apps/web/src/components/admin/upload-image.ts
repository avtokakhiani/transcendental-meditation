/** Uploads through the admin API and resolves to the public URL to embed. */
export async function uploadImage(file: File, purpose: 'detail' | 'auto' = 'detail'): Promise<string> {
  if (file.size > 64 * 1024 * 1024) throw new Error('ფაილი არ უნდა აღემატებოდეს 64 MiB-ს.');
  const response = await fetch('/api/admin/media/upload', { method: 'POST', body: file,
    headers: { 'Content-Type': 'application/octet-stream', 'X-Upload-Filename': encodeURIComponent(file.name), 'X-Image-Purpose': purpose } });
  const result = (await response.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!response.ok || result.url === undefined) throw new Error(result.error ?? 'ატვირთვა ვერ მოხერხდა');
  return result.url;
}
