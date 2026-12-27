import chat from '../api/chat.js';
import { runVercelHandler } from './vercel-adapter.js';
import { checkPost, limited, secureRedirect } from './request.js';

function apiResponse(response) {
  const result = new Response(response.body, response);
  result.headers.set('Cache-Control', 'no-store');
  result.headers.set('X-Robots-Tag', 'noindex, nofollow');
  result.headers.set('X-Content-Type-Options', 'nosniff');
  result.headers.set('Referrer-Policy', 'no-referrer');
  result.headers.set('Strict-Transport-Security', 'max-age=31536000');
  result.headers.set('X-Frame-Options', 'DENY');
  return result;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const redirect = secureRedirect(url, 'histochat.hyunseungmoon.net');
    if (redirect) return redirect;
    if (url.pathname === '/api/chat') {
      const invalid = checkPost(request, 'application/json');
      if (invalid) return apiResponse(invalid);
      if (await limited(request, env.CHAT_LIMIT)) {
        return apiResponse(new Response(null, { status: 429, headers: { 'Retry-After': '60' } }));
      }
      return apiResponse(await runVercelHandler(chat, request));
    }
    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      return apiResponse(new Response(null, { status: 404 }));
    }
    return env.ASSETS.fetch(request);
  },
};
