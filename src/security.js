// Only HTTPS URLs without embedded credentials may be published as external links.
export function safeUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    const u = new URL(value);
    return u.protocol === 'https:' && !u.username && !u.password ? u.href : '';
  } catch { return ''; }
}
export function publicKeyAllowed(key) {
  if (typeof key !== 'string') return false;
  if (key.startsWith('sb_publishable_')) return true;
  try {
    const parts = key.split('.');
    if (parts.length !== 3) return false;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload.role === 'anon';
  } catch { return false; }
}
export async function validateUpload(file, type) {
  const allowed = type === 'image' ? ['image/jpeg','image/png','image/webp'] : type === 'pdf' ? ['application/pdf'] : ['image/jpeg','image/png','image/webp','application/pdf'];
  if (!allowed.includes(file.type) || !file.size || file.size > 10*1024*1024) throw Error('Choose an allowed image or PDF, up to 10 MB.');
  const b = new Uint8Array(await file.slice(0,12).arrayBuffer());
  const starts = (...values) => values.every((v,i)=>b[i]===v);
  const ascii = (a,z) => String.fromCharCode(...b.slice(a,z));
  const valid = {'image/jpeg':starts(255,216,255), 'image/png':starts(137,80,78,71,13,10,26,10), 'image/webp':ascii(0,4)==='RIFF' && ascii(8,12)==='WEBP', 'application/pdf':ascii(0,5)==='%PDF-'};
  if (!valid[file.type]) throw Error('The file contents do not match its declared format.');
}
