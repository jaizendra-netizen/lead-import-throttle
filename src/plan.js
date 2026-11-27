import { INSTANTLY_API, LEMLIST_API, INSTANTLY_PLANS, LEMLIST_EMAIL_TIERS, LEMLIST_MULTICHANNEL } from './rules.js';

const BILLINGS = ['monthly', 'annual'];

export function importCalls(tool, leads) {
  if (!Number.isInteger(leads) || leads < 0) throw new Error('leads must be a non-negative integer');
  const per = tool === 'instantly' ? INSTANTLY_API.leadsPerCall : LEMLIST_API.leadsPerCall;
  return Math.ceil(leads / per);
}

// Lower bound on seconds to send `calls` requests without breaking the documented limits.
export function minSeconds(tool, calls) {
  if (tool === 'instantly') {
    const bySecond = Math.ceil(calls / INSTANTLY_API.perSecond);
    const byMinute = Math.ceil((calls / INSTANTLY_API.perMinute) * 60);
    return Math.max(bySecond, byMinute);
  }
  return Math.ceil(calls / LEMLIST_API.perWindow) * LEMLIST_API.windowSeconds;
}

export function formatDuration(sec) {
  if (sec < 60) return `${sec} s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m < 60) return `${m} min ${s} s`;
  return `${Math.floor(m / 60)} h ${m % 60} min`;
}

export function instantlyPlan(emailsPerMonth, contacts, billing) {
  if (!BILLINGS.includes(billing)) throw new Error('billing must be monthly or annual');
  const p = INSTANTLY_PLANS.find((x) => emailsPerMonth <= x.emails && contacts <= x.contacts);
  if (!p) return { plan: null, note: 'Above Light Speed (500,000 emails, 100,000 uploaded contacts). The page lists Enterprise as a custom quote; price not stated.' };
  return { plan: p.name, price: billing === 'annual' ? p.annual : p.monthly, limits: `${p.emails} emails, ${p.contacts} uploaded contacts` };
}

export function lemlistPlan(emailsPerMonth, users, linkedin, billing) {
  if (!BILLINGS.includes(billing)) throw new Error('billing must be monthly or annual');
  if (linkedin) {
    const per = LEMLIST_MULTICHANNEL[billing];
    return { plan: 'Multichannel', price: per * users, note: `$${per} per user a month, ${users} user(s); 5 senders per user, unlimited emails and messages.` };
  }
  const t = LEMLIST_EMAIL_TIERS.find((x) => emailsPerMonth <= x.emails);
  if (!t) return { plan: null, note: 'Above 1,000,000 emails a month: price not stated on the page.' };
  const note = t.emails > 50000 && t.emails < 1000000 ? '' : t.emails === 1000000 ? 'The page prices this tier as "up to 1,000,000 emails"; tiers between 100,000 and 1,000,000 are not stated, so this is the top tier.' : '';
  return { plan: `Email (${t.emails.toLocaleString('en-US')} emails)`, price: billing === 'annual' ? t.annual : t.monthly, note: note || 'Unlimited users and senders.' };
}

export function buildPlan({ leads, emailsPerMonth, users = 1, linkedin = false, billing = 'monthly', duplicates = 0 }) {
  const ic = importCalls('instantly', leads);
  const lc = importCalls('lemlist', leads);
  const notes = [];
  if (duplicates > 0) notes.push(`lemlist: a lead already in the campaign returns an error instead of being updated, so ${duplicates} duplicate(s) cost ${duplicates} wasted call(s). Instantly: not stated.`);
  if (linkedin) notes.push('Instantly is built for cold email and lists HeyReach among its integrations for LinkedIn; the Instantly figure above is email only.');
  return {
    instantly: { calls: ic, minSeconds: minSeconds('instantly', ic), plan: instantlyPlan(emailsPerMonth, leads, billing) },
    lemlist: { calls: lc, minSeconds: minSeconds('lemlist', lc), plan: lemlistPlan(emailsPerMonth, users, linkedin, billing) },
    notes,
  };
}
