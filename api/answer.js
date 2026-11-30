// POST /api/answer: answers a visitor's question from GeoHand's own notes for their level, through Vercel AI Gateway
// (Gemini 2.5 Flash, which the free tier covers) or DeepSeek directly when DEEPSEEK_API_KEY is set.
// Nothing is stored. The IP is used only, hashed, for the rate limit, and a site-wide daily cap bounds the spend.
import { readSubmission } from './_lib/validate.js';
import { rateKey, checkRate } from './_lib/rateLimit.js';
import { buildMessages, readAnswer } from './_lib/answer.js';

const MAX_BYTES = 4096;
// Both speak the OpenAI chat format. AI_MODEL overrides the model, so it can change without new code.
const PROVIDERS = {
  deepseek: { url: 'https://api.deepseek.com/chat/completions', model: 'deepseek-flash', extra: { thinking: { type: 'disabled' } } },
  gateway: { url: 'https://ai-gateway.vercel.sh/v1/chat/completions', model: 'google/gemini-2.5-flash', extra: { reasoning_effort: 'low' } },
};
const LIMITS = { prefix: 'ai', perHour: 15, perDay: 40 }; // per visitor, kept apart from the question inbox's budget
const DAILY_MAX = 40; // answers per UTC day for the whole site, so AI Gateway's free $5 a month lasts the month; AI_DAILY_MAX overrides
const TIMEOUT_MS = 20000;

const json = (status, body) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
const nope = (status) => json(status, { ok: false });

export async function handleAnswer(request, { store, env, fetchImpl = fetch, now = Date.now() }) {
  try {
    // on Vercel the OIDC token arrives as a request header; VERCEL_OIDC_TOKEN is only set locally (vercel env pull)
    const key = env.DEEPSEEK_API_KEY || env.AI_GATEWAY_API_KEY || request.headers.get('x-vercel-oidc-token') || env.VERCEL_OIDC_TOKEN;
    if (!key) return nope(503);
    const provider = PROVIDERS[env.DEEPSEEK_API_KEY ? 'deepseek' : 'gateway'];
    const r = await readSubmission(request, env, MAX_BYTES);
    if (r.bot) return json(200, { ok: true, answer: null });
    if (r.status) return nope(r.status);
    if (r.value.kind) return nope(400); // questions only, not bug reports
    if (!(await checkRate(store, rateKey(r.ip, env.RATE_SALT, now), now, LIMITS))) return nope(429);
    const dayKey = `ai:all:${new Date(now).toISOString().slice(0, 10)}`;
    const n = await store.incr(dayKey);
    if (n === 1) await store.expire(dayKey, 2 * 86400);
    if (n > (Number(env.AI_DAILY_MAX) || DAILY_MAX)) return nope(503);

    const { question, level, part } = r.value;
    const res = await fetchImpl(provider.url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: env.AI_MODEL || provider.model, messages: buildMessages(question, level, part), max_tokens: 1500, temperature: 0.2, ...provider.extra }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) {
      console.error('answer: provider refused', res.status, (await res.text()).slice(0, 300)); // the provider's error message, never the key
      return nope(res.status === 402 ? 503 : 502); // 402: credit used up, so answers rest until it renews
    }
    return json(200, { ok: true, answer: readAnswer(await res.json()) }); // answer null: the notes do not cover it
  } catch (e) {
    console.error('answer: failed', e?.name, e?.message);
    return nope(502);
  }
}

export default {
  async fetch(request) {
    const { Redis } = await import('@upstash/redis');
    const env = process.env;
    const store = new Redis({ url: env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL, token: env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN });
    return handleAnswer(request, { store, env });
  },
};
