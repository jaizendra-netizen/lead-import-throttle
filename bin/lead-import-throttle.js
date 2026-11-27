#!/usr/bin/env node
import { buildPlan, formatDuration } from '../src/plan.js';
import { simulate } from '../src/throttle.js';
import { INSTANTLY_API, LEMLIST_API, SOURCE, PAGE_VERIFIED, READ_ON } from '../src/rules.js';

function arg(name, def) {
  const i = process.argv.indexOf('--' + name);
  if (i === -1) return def;
  const v = process.argv[i + 1];
  return v === undefined || v.startsWith('--') ? true : v;
}

const cmd = process.argv[2];
if (!['plan', 'simulate'].includes(cmd)) {
  console.error('usage: lead-import-throttle plan --leads N --emails-per-month N [--users N] [--linkedin] [--billing monthly|annual] [--duplicates N] [--json]\n       lead-import-throttle simulate --leads N');
  process.exit(2);
}
const leads = Number(arg('leads', NaN));
if (!Number.isInteger(leads) || leads < 0) { console.error('--leads must be a non-negative integer'); process.exit(2); }

if (cmd === 'simulate') {
  const a = await simulate('instantly', leads, INSTANTLY_API.leadsPerCall, [[INSTANTLY_API.perSecond, 1000], [INSTANTLY_API.perMinute, 60000]]);
  const b = await simulate('lemlist', leads, LEMLIST_API.leadsPerCall, [[LEMLIST_API.perWindow, LEMLIST_API.windowSeconds * 1000]]);
  console.log(`Instantly: ${a.calls} call(s), last call at ${a.endMs} ms`);
  console.log(`lemlist  : ${b.calls} call(s), last call at ${b.endMs} ms (${formatDuration(Math.ceil(b.endMs / 1000))})`);
  process.exit(0);
}

const emailsPerMonth = Number(arg('emails-per-month', 0));
const plan = buildPlan({
  leads,
  emailsPerMonth,
  users: Number(arg('users', 1)),
  linkedin: arg('linkedin', false) === true,
  billing: arg('billing', 'monthly'),
  duplicates: Number(arg('duplicates', 0)),
});
if (arg('json', false) === true) {
  console.log(JSON.stringify({ source: SOURCE, pageVerified: PAGE_VERIFIED, readOn: READ_ON, ...plan }, null, 2));
  process.exit(0);
}
console.log(`Source: ${SOURCE}\n(page verified ${PAGE_VERIFIED}, read ${READ_ON}; check each vendor's own docs)\n`);
for (const t of ['instantly', 'lemlist']) {
  const x = plan[t];
  const p = x.plan;
  const price = p.plan === null ? `price not stated. ${p.note}` : `${p.plan}, $${p.price} a month${p.note ? ' (' + p.note + ')' : ''}${p.limits ? ' [' + p.limits + ']' : ''}`;
  console.log(`${t.padEnd(9)}: ${x.calls} import call(s), at least ${formatDuration(x.minSeconds)}; ${price}`);
}
for (const n of plan.notes) console.log('- ' + n);
