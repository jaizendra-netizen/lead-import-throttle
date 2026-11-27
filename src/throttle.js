// A sliding-window limiter: at most `limit` calls in any `windowMs`. The clock and sleep are
// injectable so the schedule can be tested without waiting.
export class Throttle {
  constructor({ limit, windowMs, now = () => Date.now(), sleep = (ms) => new Promise((r) => setTimeout(r, ms)) }) {
    if (!(limit > 0) || !(windowMs > 0)) throw new Error('limit and windowMs must be positive');
    this.limit = limit;
    this.windowMs = windowMs;
    this.now = now;
    this.sleep = sleep;
    this.stamps = [];
  }
  async take() {
    for (;;) {
      const t = this.now();
      this.stamps = this.stamps.filter((s) => t - s < this.windowMs);
      if (this.stamps.length < this.limit) {
        this.stamps.push(t);
        return t;
      }
      await this.sleep(this.windowMs - (t - this.stamps[0]));
    }
  }
}

// Several limits at once (Instantly has a per-second and a per-minute limit).
export class MultiThrottle {
  constructor(throttles) {
    this.throttles = throttles;
  }
  async take() {
    let t;
    for (const th of this.throttles) t = await th.take();
    return t;
  }
}

// Split leads into the batches one call can carry.
export function batches(leads, perCall) {
  const out = [];
  for (let i = 0; i < leads.length; i += perCall) out.push(leads.slice(i, i + perCall));
  return out;
}

// Dry run: returns the time (ms from start) each call would go out at, under the documented limits.
export async function simulate(tool, leadCount, perCall, limits) {
  let clock = 0;
  const now = () => clock;
  const sleep = async (ms) => { clock += ms; };
  const mk = (limit, windowMs) => new Throttle({ limit, windowMs, now, sleep });
  const th = new MultiThrottle(limits.map(([l, w]) => mk(l, w)));
  const calls = Math.ceil(leadCount / perCall);
  const times = [];
  for (let i = 0; i < calls; i++) times.push(await th.take());
  return { tool, calls, times, endMs: times.length ? times[times.length - 1] : 0 };
}
