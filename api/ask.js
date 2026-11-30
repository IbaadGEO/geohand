// POST /api/ask: stores a visitor's question in a private inbox, or a bug report (kind: 'bug') in a private list.
// Stores only the validated fields, an id and the time; the IP is used only, hashed, for the rate limit.
import { readSubmission } from './_lib/validate.js';
import { rateKey, checkRate } from './_lib/rateLimit.js';

const MAX_BYTES = 6144; // a 1,000-character report in 4-byte characters, plus its context

const json = (status, body) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
const nope = (status) => json(status, { ok: false, error: status === 429 ? 'Too many questions, try later.' : 'Could not accept that question.' });

export async function handleAsk(request, { store, env, now = Date.now() }) {
  try {
    const r = await readSubmission(request, env, MAX_BYTES);
    if (r.bot) return json(200, { ok: true }); // tell bots nothing
    if (r.status) return nope(r.status);
    if (!(await checkRate(store, rateKey(r.ip, env.RATE_SALT, now), now))) return nope(429);
    const { kind, ...value } = r.value;
    await store.lpush(kind === 'bug' ? 'bugs' : 'inbox', JSON.stringify({ id: crypto.randomUUID(), ...value, receivedAt: new Date(now).toISOString() }));
    return json(200, { ok: true });
  } catch {
    return nope(500);
  }
}

export default {
  async fetch(request) {
    const { Redis } = await import('@upstash/redis');
    const env = process.env;
    // the Vercel Marketplace integration may name the variables either way
    const store = new Redis({ url: env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL, token: env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN });
    return handleAsk(request, { store, env });
  },
};
