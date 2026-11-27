#!/bin/sh
# Lead counts here are made up for illustration.
set -e
node bin/lead-import-throttle.js plan --leads 2500 --emails-per-month 4000 --billing annual --duplicates 50
node bin/lead-import-throttle.js plan --leads 8000 --emails-per-month 30000 --linkedin --users 3 --billing monthly
node bin/lead-import-throttle.js simulate --leads 2500
