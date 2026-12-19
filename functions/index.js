'use strict';

const crypto = require('node:crypto');
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { defineSecret, defineString } = require('firebase-functions/params');
const admin = require('firebase-admin');

admin.initializeApp();
const db = admin.firestore();

const WHATSAPP_TOKEN = defineSecret('WHATSAPP_TOKEN');
const WHATSAPP_PHONE_NUMBER_ID = defineSecret('WHATSAPP_PHONE_NUMBER_ID');

// WhatsApp Business number that sends the codes is selected by WHATSAPP_PHONE_NUMBER_ID.
// The code goes to the admin account's own WhatsApp number, collected on first setup.
// Optional overrides: put them in functions/.env (see SETUP-FIREBASE.md).
const WHATSAPP_TEMPLATE_NAME = defineString('WHATSAPP_TEMPLATE_NAME', { default: 'njc_verification' });
const WHATSAPP_TEMPLATE_LANG = defineString('WHATSAPP_TEMPLATE_LANG', { default: 'en_US' });

const GRAPH_VERSION = 'v21.0';
const CODE_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;

function hashCode(salt, code) {
  return crypto.createHash('sha256').update(salt + code).digest('hex');
}

function normalizePhone(raw) {
  const cleaned = String(raw || '').replace(/[\s\-().]/g, '');
  if (!/^\+?\d{8,15}$/.test(cleaned)) return '';
  return cleaned.startsWith('+') ? cleaned : `+${cleaned}`;
}

function maskNumber(to) {
  return `+${to.slice(0, 3)} •••• ${to.slice(-4)}`;
}

async function sendTemplateMessage(toDigits, code) {
  const phoneId = WHATSAPP_PHONE_NUMBER_ID.value();
  const token = WHATSAPP_TOKEN.value();

  const res = await fetch(`https://graph.facebook.com/${GRAPH_VERSION}/${phoneId}/messages`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: toDigits,
      type: 'template',
      template: {
        name: WHATSAPP_TEMPLATE_NAME.value(),
        language: { code: WHATSAPP_TEMPLATE_LANG.value() },
        components: [{ type: 'body', parameters: [{ type: 'text', text: code }] }],
      },
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    console.error('WhatsApp send failed', res.status, detail.slice(0, 400));
    throw new HttpsError('internal', 'WhatsApp did not accept the message. Check the WhatsApp setup and try again.');
  }
}

// Tells the sign-in screen whether a WhatsApp-verified admin account exists yet.
exports.adminExists = onCall(async () => {
  const snap = await db.collection('admins').where('verifiedAt', '>', new Date(0)).limit(1).get();
  return { exists: !snap.empty };
});

// Sends a fresh 6-digit sign-in code to the admin WhatsApp number.
exports.sendWhatsAppCode = onCall(
  { secrets: [WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID] },
  async (request) => {
    const uid = request.auth?.uid;
    if (!uid) throw new HttpsError('unauthenticated', 'Sign in with your email and password first.');

    const user = await admin.auth().getUser(uid);
    let phone = user.phoneNumber || '';
    if (!phone) {
      phone = normalizePhone(request.data?.phone);
      if (!phone) {
        throw new HttpsError('invalid-argument', 'Enter the WhatsApp number that should get the code, with country code (for example +973 3xxx xxxx).');
      }
      try {
        await admin.auth().updateUser(uid, { phoneNumber: phone });
      } catch (err) {
        if (err?.code === 'auth/phone-number-already-exists') {
          throw new HttpsError('already-exists', 'That WhatsApp number is already linked to another admin account.');
        }
        throw new HttpsError('invalid-argument', 'That WhatsApp number did not work. Check the country code and try again.');
      }
    }
    const to = phone.replace(/\D/g, '');

    const ref = db.collection('adminOtpCodes').doc(uid);
    const existing = await ref.get();
    const now = Date.now();
    if (existing.exists && now - (existing.data().sentAt || 0) < RESEND_COOLDOWN_MS) {
      throw new HttpsError('resource-exhausted', 'A code was just sent. Wait a minute before asking for another one.');
    }

    const code = String(crypto.randomInt(100000, 1000000));
    const salt = crypto.randomBytes(16).toString('hex');

    await ref.set({
      hash: hashCode(salt, code),
      salt,
      email: request.auth.token.email || null,
      phone: maskNumber(to),
      sentAt: now,
      expiresAt: now + CODE_TTL_MS,
      attempts: 0,
    });

    try {
      await sendTemplateMessage(to, code);
    } catch (err) {
      await ref.delete();
      throw err;
    }

    return { sent: true, to: maskNumber(to) };
  },
);

// Checks the code; on success the account gets the admin claim used by Firestore rules.
exports.verifyWhatsAppCode = onCall(async (request) => {
  const uid = request.auth?.uid;
  if (!uid) throw new HttpsError('unauthenticated', 'Sign in with your email and password first.');

  const code = String(request.data?.code || '').replace(/\D/g, '');
  if (code.length !== 6) {
    throw new HttpsError('invalid-argument', 'Enter the 6-digit code from WhatsApp.');
  }

  const ref = db.collection('adminOtpCodes').doc(uid);
  const snap = await ref.get();
  if (!snap.exists) {
    throw new HttpsError('failed-precondition', 'Ask for a new code first.');
  }

  const data = snap.data();
  if (Date.now() > data.expiresAt) {
    await ref.delete();
    throw new HttpsError('deadline-exceeded', 'That code has expired. Tap Resend code for a new one.');
  }
  if ((data.attempts || 0) >= MAX_ATTEMPTS) {
    await ref.delete();
    throw new HttpsError('resource-exhausted', 'Too many wrong tries. Tap Resend code for a new one.');
  }

  if (hashCode(data.salt, code) !== data.hash) {
    await ref.update({ attempts: admin.firestore.FieldValue.increment(1) });
    throw new HttpsError('permission-denied', 'That code is not correct. Check WhatsApp and try again.');
  }

  await ref.delete();
  const user = await admin.auth().getUser(uid);
  await admin.auth().setCustomUserClaims(uid, { ...(user.customClaims || {}), admin: true });
  await db.collection('admins').doc(uid).set({
    email: user.email || null,
    phone: user.phoneNumber || null,
    verifiedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  return { ok: true };
});
