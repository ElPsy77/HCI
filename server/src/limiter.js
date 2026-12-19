import { createHash } from 'node:crypto';

/** IP не хранится: только усечённый SHA-256 с солью окружения. */
export const hashIp = (ip, salt) => createHash('sha256').update(`${salt}:${ip}`).digest('hex').slice(0, 16);

const day = (now) => now.toISOString().slice(0, 10);

/**
 * Лимиты против исчерпания квоты:
 *  - perIp запросов за windowSec с одного IP;
 *  - dailyCap запросов на всё окружение в сутки (UTC).
 * Возвращает { ok, reason, retryAfterSec }.
 */
export function createMemoryLimiter({ perIp, windowSec, dailyCap }) {
  const ips = new Map();
  const days = new Map();
  return {
    kind: 'memory',
    async take(ipHash, now = new Date()) {
      const w = Math.floor(now.getTime() / 1000 / windowSec);
      const key = `${ipHash}:${w}`;
      const d = day(now);
      const usedDay = days.get(d) ?? 0;
      if (usedDay >= dailyCap) return { ok: false, reason: 'daily', retryAfterSec: 3600 };
      const used = ips.get(key) ?? 0;
      if (used >= perIp) return { ok: false, reason: 'ip', retryAfterSec: windowSec - (Math.floor(now.getTime() / 1000) % windowSec) };
      ips.set(key, used + 1);
      days.set(d, usedDay + 1);
      return { ok: true };
    },
    async record() {},
  };
}

export function createFirestoreLimiter({ firestore, FieldValue, env, perIp, windowSec, dailyCap }) {
  const rl = firestore.collection(`orbis_${env}_ratelimits`);
  const usage = firestore.collection(`orbis_${env}_usage`);
  return {
    kind: 'firestore',
    async take(ipHash, now = new Date()) {
      const sec = Math.floor(now.getTime() / 1000);
      const w = Math.floor(sec / windowSec);
      const ipRef = rl.doc(`${ipHash}_${w}`);
      const dayRef = usage.doc(day(now));
      return firestore.runTransaction(async (tx) => {
        const [ipSnap, daySnap] = await Promise.all([tx.get(ipRef), tx.get(dayRef)]);
        const usedDay = daySnap.exists ? daySnap.get('requests') ?? 0 : 0;
        if (usedDay >= dailyCap) return { ok: false, reason: 'daily', retryAfterSec: 3600 };
        const used = ipSnap.exists ? ipSnap.get('count') ?? 0 : 0;
        if (used >= perIp) return { ok: false, reason: 'ip', retryAfterSec: windowSec - (sec % windowSec) };
        // expireAt используется TTL-политикой Firestore: старые окна удаляются автоматически.
        tx.set(ipRef, { count: used + 1, expireAt: new Date((w + 2) * windowSec * 1000) }, { merge: true });
        tx.set(dayRef, { requests: FieldValue.increment(1), expireAt: new Date(now.getTime() + 90 * 86400000) }, { merge: true });
        return { ok: true };
      });
    },
    /** Учёт токенов за сутки — для главы о стоимости и для дашборда. */
    async record(usageTokens, now = new Date()) {
      await usage.doc(day(now)).set(
        {
          promptTokens: FieldValue.increment(usageTokens.prompt ?? 0),
          outputTokens: FieldValue.increment((usageTokens.output ?? 0) + (usageTokens.thoughts ?? 0)),
        },
        { merge: true },
      );
    },
  };
}
