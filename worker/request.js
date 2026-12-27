// Keep the public page and API on the same origin. Local development uses the loopback host.
export function secureRedirect(url, host) {
  if (url.protocol !== 'http:' || url.hostname !== host) return null;
  url.protocol = 'https:';
  url.port = '';
  return new Response(null, {
    status: 308,
    headers: { Location: url.href, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' },
  });
}

export async function limited(request, binding) {
  const key = request.headers.get('cf-connecting-ip');
  if (!key) return false; // Local test requests outside Cloudflare.
  const { success } = await binding.limit({ key });
  return !success;
}

export function checkPost(request, expectedType) {
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  if (request.headers.get('origin') !== new URL(request.url).origin) return new Response(null, { status: 403 });
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== expectedType) {
    return new Response(null, { status: 415 });
  }
  return null;
}

