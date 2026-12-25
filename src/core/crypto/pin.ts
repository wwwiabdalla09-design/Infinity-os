/**
 * TEMPORARY LOCAL CONVENIENCE LOCK ONLY.
 *
 * IMPORTANT SECURITY NOTE:
 * Hashing a PIN client-side with SHA-256 and storing it in localStorage is NOT real security
 * (anyone with device DevTools access can inspect or bypass client-side state).
 * Real authentication and authorization will be implemented via Supabase Auth in Phase 5.
 */
export async function hashLocalPin(pin: string): Promise<string> {
  const normalized = pin.trim();
  if (!normalized) return '';
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(`infinity-local-v7:${normalized}`);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Minimal fallback for non-secure test contexts only (not security-grade)
  let h = 2166136261;
  for (let i = 0; i < normalized.length; i++) {
    h ^= normalized.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fb-${(h >>> 0).toString(16)}`;
}

export async function verifyLocalPin(pin: string, expectedHash: string): Promise<boolean> {
  if (!expectedHash) return true;
  const candidate = await hashLocalPin(pin);
  return candidate === expectedHash;
}
