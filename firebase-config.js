// Firebase web app config — project njcenter-f2e41 (NJ Center Web, account noora.aljowder83@gmail.com).
// With these filled in, admin sign-in, WhatsApp verification and the catalogue/orders run on Firebase.
// Setup steps: SETUP-FIREBASE.md
export const firebaseConfig = {
  apiKey: 'AIzaSyB80DdrI5GxwsCjkcOh8XYDTKZIIzF816c',
  authDomain: 'njcenter-f2e41.firebaseapp.com',
  projectId: 'njcenter-f2e41',
  storageBucket: 'njcenter-f2e41.firebasestorage.app',
  messagingSenderId: '602602297985',
  appId: '1:602602297985:web:459553f7874ec6e8ba0b80',
};

// The WhatsApp Business number that sends admin sign-in codes.
export const WHATSAPP_SENDER_NUMBER = '+973 36002014';

// Admin sign-in with WhatsApp codes needs the Cloud Functions in `functions/` (Blaze plan).
// Until they are deployed, admins sign in with email + password only. Set to true after
// `firebase deploy --only functions` and redeploy hosting.
export const WHATSAPP_CODES_ENABLED = false;

export function isFirebaseConfigured() {
  const c = firebaseConfig;
  return Boolean(
    c.apiKey && !/^PASTE/i.test(c.apiKey)
    && c.projectId && !/^your-project/i.test(c.projectId)
    && c.appId && !/^1:0{12}:/i.test(c.appId),
  );
}
