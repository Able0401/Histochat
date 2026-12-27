import chat from '../api/chat.js';
import { runVercelHandler } from './vercel-adapter.js';
import { checkPost, limited, secureRedirect } from './request.js';

// Every chat request costs money, so the whole site shares one counter per UTC day (about 100 conversations).
const CHATS_PER_DAY = 1000;

/** Durable Object with a single instance: answers 204 while today's count is under the limit, then 503. */
export class DailyCount {
  constructor(ctx) {
    this.storage = ctx.storage;
  }

  async fetch() {
    const day = new Date().toISOString().slice(0, 10);
    const saved = await this.storage.get('today');
    const count = saved?.day === day ? saved.count : 0;
    if (count >= CHATS_PER_DAY) return new Response(null, { status: 503 });
    await this.storage.put('today', { day, count: count + 1 });
    return new Response(null, { status: 204 });
  }
}

/** A counter that cannot be read refuses the request. */
async function underDailyLimit(env) {
  try {
    const counter = env.DAILY_COUNT.get(env.DAILY_COUNT.idFromName('chat'));
    return (await counter.fetch('https://daily-count/')).ok;
  } catch (error) {
    console.error('daily count failed:', error);
    return false;
  }
}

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
      if (!(await underDailyLimit(env))) return apiResponse(new Response(null, { status: 503 }));
      return apiResponse(await runVercelHandler(chat, request));
    }
    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      return apiResponse(new Response(null, { status: 404 }));
    }
    const asset = await env.ASSETS.fetch(request);
    if (asset.status !== 404) return asset;
    // A build file requested in the middle of a deployment must not stay missing in the browser.
    const missing = new Response(asset.body, asset);
    missing.headers.set('Cache-Control', 'no-store');
    return missing;
  },
};
