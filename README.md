# lead-import-throttle

A small Node.js command-line tool (no dependencies) for the question behind the comparison
[Instantly vs lemlist: Pricing, API, MCP and Channels](https://www.onegtmlab.dev/tool-directory/compare/instantly-vs-lemlist):
if I load a given number of leads through each tool's API, how many calls is that, how long does it take inside the published rate limits, and which published plan covers my volume?

It uses only what that page states. The page reads "Verified 25 Oct 2026"; this tool's numbers were written from a read of the page on
**28 Nov 2026**. Vendors change limits and prices, so check Instantly's and lemlist's own docs before you load anything.

## What it does

From the page:

- Instantly: up to 1,000 leads per `POST /api/v2/leads/add` call; 100 requests a second and 6,000 a minute per workspace, shared by all keys.
  Plans priced by email and uploaded-contact volume: Growth $47 a month ($37.60 annual, 5,000 emails, 1,000 uploaded contacts), Hyper Growth $97
  ($77.60, 125,000 emails, 25,000 contacts), Light Speed $358 ($286.30, 500,000 emails, 100,000 contacts).
- lemlist: one lead per create call, and a lead already in the campaign returns an error instead of being updated; 20 requests per 2 seconds per key.
  Email plan: $69 a month ($55 billed yearly) for 50,000 emails, $89 ($71) for 100,000, $659 ($527) up to 1,000,000 emails, unlimited users and senders.
  Multichannel (LinkedIn, calls, SMS) is $109 a user a month ($87 yearly).

`plan` prints calls, the shortest time the limits allow, and the cheapest listed plan. `simulate` runs a sliding-window limiter on a fake clock and
prints when the last call would go out. The `Throttle` class in `src/throttle.js` is the same limiter, with an injectable clock, if you want to reuse it
in your own import script.

What the page does not say, so the tool says "not stated": lemlist tiers between 100,000 and 1,000,000 emails (it shows the top tier), prices
above Light Speed or above 1,000,000 emails, how Instantly treats duplicate leads, and any uploaded-contact limit on lemlist. The tool treats the
number of leads in one import as the uploaded-contact count for Instantly's plan limit, which is its own simplification.

```bash
node bin/lead-import-throttle.js plan --leads 2500 --emails-per-month 4000 --billing annual --duplicates 50
node bin/lead-import-throttle.js plan --leads 8000 --emails-per-month 30000 --linkedin --users 3
node bin/lead-import-throttle.js simulate --leads 2500
```

## Test

```bash
npm test
sh examples/run.sh
```

The tests check each rule above (3 Instantly calls for 2,500 leads, 250 seconds for 2,500 lemlist calls at 20 per 2 seconds, plan choice on both
emails and contacts, per-user Multichannel pricing, the "not stated" cases, and that the limiter never puts more than 20 calls in any 2-second
window). All lead counts in `examples/` are made up. MIT licensed.
