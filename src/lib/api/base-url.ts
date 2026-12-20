/**
 * Base URL for API calls.
 *
 * Browser: uses the public API URL.
 * Server (SSR): uses the internal Docker network URL when available, so
 * server-rendered pages don't loop out through the public domain/Traefik/TLS.
 */
export function getApiBaseUrl(): string {
  const publicUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://127.0.0.1:8000/api';
  if (typeof window !== 'undefined') return publicUrl;
  if (process.env.API_INTERNAL_URL) return process.env.API_INTERNAL_URL;
  if (publicUrl.includes('api.wileef.com')) return 'http://alia_nginx/api';
  return publicUrl;
}
