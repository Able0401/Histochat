// Runs a Vercel-style (req, res) API handler inside a Cloudflare Worker.
// Only the parts of req/res these handlers use are implemented.
export async function runVercelHandler(handler, request) {
  const url = new URL(request.url);
  const maxBytes = 192 * 1024;
  if (Number(request.headers.get('content-length')) > maxBytes) return new Response(null, { status: 413 });
  let body;
  if (request.body) {
    const reader = request.body.getReader();
    const decoder = new TextDecoder();
    let text = '';
    let bytes = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBytes) {
        await reader.cancel();
        return new Response(null, { status: 413 });
      }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
    try { body = JSON.parse(text); } catch { return new Response(null, { status: 400 }); }
  }
  const req = {
    method: request.method,
    url: url.pathname + url.search,
    headers: Object.fromEntries(request.headers),
    query: Object.fromEntries(url.searchParams),
    body,
  };

  return new Promise((resolve) => {
    let status = 200;
    const headers = new Headers();
    const send = (payload) => resolve(new Response(payload ?? null, { status, headers }));
    const res = {
      status(code) { status = code; return res; },
      setHeader(key, value) { headers.set(key, value); return res; },
      json(obj) { headers.set('Content-Type', 'application/json'); send(JSON.stringify(obj)); return res; },
      send(payload) { send(typeof payload === 'object' && payload !== null ? JSON.stringify(payload) : payload); return res; },
      end(payload) { send(payload); return res; },
    };
    Promise.resolve()
      .then(() => handler(req, res))
      .catch(() => {
        resolve(new Response('Internal Server Error', { status: 500 }));
      });
  });
}
