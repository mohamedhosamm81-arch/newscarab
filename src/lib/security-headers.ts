export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  "connect-src 'self' https://*.supabase.co https://*.lovable.cloud wss://*.supabase.co",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self' https://lovable.dev https://*.lovable.dev https://*.lovable.app",
].join("; ");
export function withSecurityHeaders(response: Response, pathname = ""): Response {
  const res = new Response(response.body, response);
  res.headers.set("Content-Security-Policy", CONTENT_SECURITY_POLICY);
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()");
  res.headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  const privatePage = /^\/admin(?:\/|$)/.test(pathname) || pathname === "/reset-password";
  if (res.status >= 400 || privatePage) res.headers.set("Cache-Control", "no-store");
  if (privatePage) res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}
