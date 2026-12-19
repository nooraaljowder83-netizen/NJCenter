// Switches on Email + Password sign-in for the njcenter-f2e41 Firebase project.
// Run it after the project is on the Blaze plan:  node tools/enable-email-signin.mjs
// It uses the account you are already signed in with in the Firebase CLI (firebase login).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execSync } from 'node:child_process';

const PROJECT = 'njcenter-f2e41';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Any CLI call refreshes the cached access token when it is close to expiring.
try {
  execSync('firebase projects:list', { stdio: 'ignore' });
} catch {
  console.error('Could not run the Firebase CLI. Install it with: npm install -g firebase-tools, then run: firebase login');
  process.exit(1);
}

const configPath = path.join(os.homedir(), '.config', 'configstore', 'firebase-tools.json');
let token = '';
try {
  token = JSON.parse(fs.readFileSync(configPath, 'utf8')).tokens?.access_token || '';
} catch { /* handled below */ }
if (!token) {
  console.error('You are not signed in to the Firebase CLI. Run: firebase login');
  process.exit(1);
}

const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
const configUrl = `https://identitytoolkit.googleapis.com/admin/v2/projects/${PROJECT}/config`;

async function call(url, options = {}) {
  const res = await fetch(url, { ...options, headers });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* not JSON */ }
  return { ok: res.ok, status: res.status, json, text };
}

let cfg = await call(configUrl);

if (!cfg.ok) {
  const init = await call(
    `https://identitytoolkit.googleapis.com/v2/projects/${PROJECT}/identityPlatform:initializeAuth`,
    { method: 'POST', body: '{}' },
  );
  const initMessage = init.json?.error?.message || init.text.slice(0, 300);
  if (!init.ok && !/already/i.test(initMessage)) {
    console.error('Could not start Authentication:', initMessage);
    if (/billing/i.test(initMessage)) {
      console.error('Turn on the Blaze plan for', PROJECT, 'first: https://console.firebase.google.com/project/' + PROJECT + '/usage/details');
    }
    process.exit(1);
  }
  for (let i = 0; i < 12 && !cfg.ok; i += 1) {
    await sleep(1500);
    cfg = await call(configUrl);
  }
}

if (!cfg.ok) {
  console.error('Authentication did not come up. Open Firebase console → Authentication → Get started, then run this script again.');
  process.exit(1);
}

if (cfg.json?.signIn?.email?.enabled === true) {
  console.log(`Email + Password sign-in is already on for ${PROJECT}.`);
  process.exit(0);
}

const patch = await call(`${configUrl}?updateMask=signIn.email.enabled,signIn.email.passwordRequired`, {
  method: 'PATCH',
  body: JSON.stringify({ signIn: { email: { enabled: true, passwordRequired: true } } }),
});
if (!patch.ok) {
  console.error('Could not switch on Email + Password:', patch.json?.error?.message || patch.text.slice(0, 300));
  process.exit(1);
}

const check = await call(configUrl);
if (check.json?.signIn?.email?.enabled !== true) {
  console.error('Email + Password did not stay on. Switch it on in the Firebase console (Authentication → Sign-in method).');
  process.exit(1);
}

console.log(`Done: Email + Password sign-in is on for ${PROJECT}.`);
