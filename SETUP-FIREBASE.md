# NJ Center — Firebase + WhatsApp verification

## What is already done (project `njcenter-f2e41`, account noora.aljowder83@gmail.com)

| Piece | Status |
| --- | --- |
| Firebase project **NJCenter** (`njcenter-f2e41`) | Yours — linked to this site (`.firebaserc`, `firebase-config.js`) |
| Web app **NJ Center Web** | Created, config saved in `firebase-config.js` |
| Hosting at <https://njcenter-f2e41.web.app> | Live — redeploy with `firebase deploy --only hosting`. The old URL <https://nj-center-bh.web.app> serves the same build against this project too (deploy it with `firebase login:use unicity.bahrain83@gmail.com`, `firebase deploy --only hosting --project nj-center-bh`, then `firebase login:use noora.aljowder83@gmail.com`) |
| Firestore database `(default)` in `nam5` | Created — seeded with the 5 default doors and default Visit details |
| Firestore security rules (`firestore.rules`) | Deployed — redeploy with `firebase deploy --only firestore:rules` |
| Email + Password sign-in | Already switched on for this project |
| Cloud demo admin `demo@njcenter.bh` | Created in Authentication, with an `admins/{uid}` record (password shared separately, not stored in this repo) |
| Cloud Functions (`functions/index.js`) | **Waiting on Blaze billing** (step 1) |
| WhatsApp sender / template / token at Meta | **To do by you** (step 2) |

Until Blaze is on and the functions are deployed, Admin signs in with **email + password only**
(`WHATSAPP_CODES_ENABLED = false` in `firebase-config.js`). The hosted site and `127.0.0.1:5500`
both work against Firestore: sign in at Admin with **demo@njcenter.bh** and the cloud demo password
to add products, edit stores/settings and see real orders. To try the sample data without
Firebase, open the **demo preview**: <https://njcenter-f2e41.web.app/?demo=1> — sign in with
**demo@njcenter.bh** and password **DemoAdmin#2026** (runs in that browser only, with sample
products, orders and customers). Offline mode is still available for development: put the
`PASTE_YOUR_API_KEY` placeholder back in `firebase-config.js` to use browser-only mode.

When Blaze and the functions are ready: set `WHATSAPP_CODES_ENABLED = true` in `firebase-config.js`,
run `firebase deploy --only hosting`, then create the real admin with **Set up admin access** on
the site. After that, delete the cloud demo admin: Authentication → Users → `demo@njcenter.bh` →
Delete, and delete its document in Firestore → `admins` (the one whose `email` is
`demo@njcenter.bh`).

The Firebase CLI in this folder is set to project `njcenter-f2e41` and account
`noora.aljowder83@gmail.com`. If a deploy says it cannot access the project, run
`firebase login:use noora.aljowder83@gmail.com` and `firebase use njcenter-f2e41` in `D:\NJCenter`.

How the code works once everything is on:

- admin signs in with **email + password** (Firebase Authentication)
- a **6-digit code is sent by WhatsApp from +973 36002014** to the WhatsApp number entered at
  first admin setup, and must be entered to finish signing in
- stores, products, orders and settings live in Firestore, shared across every device

### Collections in Firestore

Nothing needs to be created by hand.

| Collection | What it holds | How it gets filled |
| --- | --- | --- |
| `stores` | One doc per door (`fashion`, `baby`, `bites`, `home`, `scents`) | Already seeded; admin edits/deletes/adds |
| `settings` | Doc `main`: address, hours, map link, phone numbers, WhatsApp, email, Instagram | Already seeded; admin edits in Settings |
| `products` | One doc per product with its details | Created by the admin from the Products tab |
| `orders` | One doc per customer order | Created by customers at checkout; admin updates status |
| `admins` | One doc per admin: `email`, `phone`, `verifiedAt` (WhatsApp-verified) or `demo: true` (temporary password-only admin) | Written only by the `verifyWhatsAppCode` function or seeded by the owner — never from the browser |
| `adminOtpCodes` | Temporary sign-in codes (hashed, 10 min) | Written and deleted by the functions — do not add by hand |

`products` and `orders` stay empty (and hidden) in the console until the first one is added.

---

## After you turn on Blaze (about 15 minutes total)

### 1. Turn on the Blaze plan

Firebase console → project **njcenter-f2e41** → **Usage and details** → **Upgrade plan** →
Blaze (pay as you go) → link a billing account.

Blaze unlocks Cloud Functions and lets the WhatsApp secrets be stored. The Firebase free
monthly allowances still apply; a small shop pays only for usage above them.

### 2. Prepare the WhatsApp sender `+973 36002014` at Meta (one-time)

Codes are sent **from +973 36002014** and go **to** the WhatsApp number entered with the admin
account.

1. Go to <https://developers.facebook.com> → **My Apps → Create App → Business**.
2. Add the **WhatsApp** product → **Set up**.
3. **WhatsApp → API Setup**:
   - note the **Phone number ID** of `+973 36002014` (needed in step 3);
   - while testing you can use Meta's free **test sender number** instead — then add your own
     phone to the **To** allow-list first, since test numbers only message numbers you add there.
4. **Register `+973 36002014` as sender:** **WhatsApp Manager → Phone numbers → Add phone
   number**, add `+973 36002014`, verify it by SMS/voice. A number still active on the normal
   WhatsApp app must be removed from the app first (or moved with Meta's coexistence option where
   offered), so expect a short interruption on that phone.
5. **Message template:** WhatsApp Manager → **Message templates → Create template**:
   - Name: `njc_verification`
   - Category: **Utility**
   - Language: **English (US)**
   - Body: `Your NJ Center verification code is {{1}}. It expires in 10 minutes. Do not share it with anyone.`
   - No header, footer or buttons. Wait until the status is **Approved**.
6. **Access token:** Meta Business Settings → **Users → System users** → create a system user
   (Admin) → **Assign assets** → your app with full control → **Generate new token** → pick the
   app → permission `whatsapp_business_messaging` → copy the token (choose the never-expiring
   option; the token on the API Setup page expires after 24 hours).

### 3. Store the two WhatsApp secrets

```bash
firebase functions:secrets:set WHATSAPP_TOKEN              # the system-user token from step 2
firebase functions:secrets:set WHATSAPP_PHONE_NUMBER_ID    # Phone number ID of +973 36002014
```

Optional — only if your template uses a different name/language, create `functions/.env`:

```
WHATSAPP_TEMPLATE_NAME=njc_verification
WHATSAPP_TEMPLATE_LANG=en_US
```

The code recipient is not set here: it is the WhatsApp number entered with the admin account at
first setup (saved on the account, so later sign-ins ask only for email + password + code).

### 4. Deploy the functions

```bash
cd functions
npm install
cd ..
firebase deploy --only functions
```

That uploads `sendWhatsAppCode`, `verifyWhatsAppCode` and `adminExists` (default region
`us-central1`).

Then switch admin sign-in to WhatsApp codes: in `firebase-config.js` set
`WHATSAPP_CODES_ENABLED = true` and run `firebase deploy --only hosting`.

### 5. First admin sign-in

1. Open <https://njcenter-f2e41.web.app> → **Admin** → **Set up admin access**.
2. Enter the admin **email**, the **WhatsApp number** that should receive codes, and a password
   (8+ characters) → **Create account**.
3. A 6-digit code arrives on WhatsApp **from +973 36002014** at that number. Enter it → **Verify**.
4. The doors and Visit details are already in Firestore, so the hall is ready at once. Every store,
   product, order status and setting the admin changes is saved to Firestore for every device.

Next time: **Admin → email + password → code from WhatsApp +973 36002014 → Verify.**

To publish site changes after editing files: `firebase deploy --only hosting`.

---

## What the backend enforces

- Codes: random 6 digits, stored only as a salted hash, valid 10 minutes, 5 tries max, one new
  code per minute. Only the signed-in user can request or redeem their own code.
- An admin is an account that holds the `admin` custom claim (set after WhatsApp verification)
  or has a document in `admins/{uid}` (temporary password-only admin until the functions are
  deployed). `firestore.rules` lets anyone read stores/products/settings and create an order,
  while editing stores/products, reading or updating orders, and changing settings require an
  admin.
- `adminOtpCodes` and `admins` cannot be written from the browser at all; an account can read
  only its own `admins/{uid}` document.

## Common messages

| Message | Cause / fix |
| --- | --- |
| "Cloud sign-in is not ready yet…" | Blaze not on, or functions not deployed yet (steps 1, 4). |
| "Email sign-in is not switched on in Firebase yet." | Should not happen on `njcenter-f2e41` (it is on); otherwise run `node tools/enable-email-signin.mjs`. |
| "WhatsApp did not accept the message." | Token expired/wrong, wrong Phone number ID, template not approved yet, or recipient not on the allow-list of a test number. Logs: `firebase functions:log`. |
| "A code was just sent…" | 60-second resend cooldown. |
| "Saved here, but the cloud did not answer." | Rules not deployed, or the account has not finished the WhatsApp step so it lacks the `admin` claim. |

## Costs

- Firebase Blaze: free monthly allowance for Firestore and Functions; a small shop stays inside it.
- Meta WhatsApp: Utility template messages are billed per message by Meta (a small fraction of a
  cent to a few cents depending on country). A code is only sent when an admin signs in.
