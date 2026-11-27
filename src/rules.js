// Every number here comes from the OneGTMLab comparison page
// https://www.onegtmlab.dev/tool-directory/compare/instantly-vs-lemlist
// The page reads "Verified 25 Oct 2026"; these numbers were copied from it on 28 Nov 2026.
// Vendors change limits and prices: check Instantly's and lemlist's own docs first.

export const SOURCE = 'https://www.onegtmlab.dev/tool-directory/compare/instantly-vs-lemlist';
export const PAGE_VERIFIED = '25 Oct 2026';
export const READ_ON = '28 Nov 2026';

// API limits stated on the page.
export const INSTANTLY_API = {
  leadsPerCall: 1000, // up to 1,000 leads per POST /api/v2/leads/add call
  perSecond: 100, // 100 requests a second per workspace, shared by all keys
  perMinute: 6000, // and 6,000 a minute per workspace
};
export const LEMLIST_API = {
  leadsPerCall: 1, // one lead per create call
  perWindow: 20, // 20 requests per 2 seconds per key
  windowSeconds: 2,
};

// Plans stated on the page (US dollars a month). Instantly is priced per workspace by volume;
// emails and uploaded contacts are the limits the page lists.
export const INSTANTLY_PLANS = [
  { name: 'Growth', emails: 5000, contacts: 1000, monthly: 47, annual: 37.6 },
  { name: 'Hyper Growth', emails: 125000, contacts: 25000, monthly: 97, annual: 77.6 },
  { name: 'Light Speed', emails: 500000, contacts: 100000, monthly: 358, annual: 286.3 },
];

// lemlist Email plan tiers the page prices. Tiers between 100,000 and 1,000,000 emails are not stated.
export const LEMLIST_EMAIL_TIERS = [
  { emails: 50000, monthly: 69, quarterly: 62, annual: 55 },
  { emails: 100000, monthly: 89, annual: 71 },
  { emails: 1000000, monthly: 659, annual: 527 },
];
// lemlist Multichannel is per user, unlimited emails and messages, 5 senders per user, LinkedIn included.
export const LEMLIST_MULTICHANNEL = { monthly: 109, quarterly: 99, annual: 87 };
