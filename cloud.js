import { firebaseConfig } from './firebase-config.js';

const SDK = 'https://www.gstatic.com/firebasejs/11.6.0';

let auth = null;
let db = null;
let fns = null;
let A = null;
let F = null;
let H = null;

export async function initCloud() {
  if (auth) return;
  const [appMod, authMod, fsMod, fnMod] = await Promise.all([
    import(`${SDK}/firebase-app.js`),
    import(`${SDK}/firebase-auth.js`),
    import(`${SDK}/firebase-firestore.js`),
    import(`${SDK}/firebase-functions.js`),
  ]);
  const app = appMod.initializeApp(firebaseConfig);
  A = authMod;
  F = fsMod;
  H = fnMod;
  auth = authMod.getAuth(app);
  db = fsMod.getFirestore(app);
  fns = fnMod.getFunctions(app);
}

function callable(name) {
  return H.httpsCallable(fns, name);
}

/* ---------- admin auth ---------- */

export async function adminExists() {
  const res = await callable('adminExists')();
  return Boolean(res.data?.exists);
}

export function signIn(email, password) {
  return A.signInWithEmailAndPassword(auth, email, password);
}

export function createAccount(email, password) {
  return A.createUserWithEmailAndPassword(auth, email, password);
}

export async function signOutCloud() {
  if (auth?.currentUser) await A.signOut(auth);
}

export async function sendWhatsAppCode(phone) {
  const res = await callable('sendWhatsAppCode')(phone ? { phone } : {});
  return res.data || {};
}

export async function verifyWhatsAppCode(code) {
  const res = await callable('verifyWhatsAppCode')({ code });
  return res.data || {};
}

export async function changePassword(next) {
  if (!auth?.currentUser) {
    throw Object.assign(new Error('Sign out, sign in again, then change the password.'), { code: 'auth/requires-recent-login' });
  }
  await A.updatePassword(auth.currentUser, next);
}

export async function hasAdminClaim() {
  if (!auth?.currentUser) return false;
  try {
    const token = await auth.currentUser.getIdTokenResult(true);
    return token.claims?.admin === true;
  } catch {
    return false;
  }
}

export async function authRestored() {
  if (!auth) return;
  try {
    await auth.authStateReady();
  } catch { /* ignore */ }
}

export async function checkAdminAccount() {
  if (!auth?.currentUser) return false;
  try {
    const snap = await F.getDoc(F.doc(db, 'admins', auth.currentUser.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

/* ---------- catalogue, orders, settings ---------- */

function mapSnap(snap) {
  return snap.docs.map((d) => ({ ...d.data(), id: d.id }));
}

function watchCollection(name, cb, onError) {
  return F.onSnapshot(F.collection(db, name), (snap) => cb(mapSnap(snap)), (err) => onError?.(err));
}

export function watchStores(cb, onError) {
  return watchCollection('stores', cb, onError);
}

export function watchProducts(cb, onError) {
  return watchCollection('products', cb, onError);
}

export function watchOrders(cb, onError) {
  const q = F.query(F.collection(db, 'orders'), F.orderBy('at', 'desc'));
  return F.onSnapshot(q, (snap) => cb(mapSnap(snap)), (err) => onError?.(err));
}

export function watchSettings(cb, onError) {
  return F.onSnapshot(
    F.doc(db, 'settings', 'main'),
    (snap) => cb(snap.exists() ? snap.data() : null),
    (err) => onError?.(err),
  );
}

export async function getStoresOnce() {
  const snap = await F.getDocs(F.collection(db, 'stores'));
  return mapSnap(snap);
}

export async function getSettingsOnce() {
  const snap = await F.getDoc(F.doc(db, 'settings', 'main'));
  return snap.exists() ? snap.data() : null;
}

export function saveStore(store) {
  return F.setDoc(F.doc(db, 'stores', store.id), store);
}

export function deleteStore(id) {
  return F.deleteDoc(F.doc(db, 'stores', id));
}

export function saveProduct(product) {
  return F.setDoc(F.doc(db, 'products', product.id), product);
}

export function deleteProduct(id) {
  return F.deleteDoc(F.doc(db, 'products', id));
}

export function saveOrder(order) {
  return F.setDoc(F.doc(db, 'orders', order.id), order);
}

export function deleteOrder(id) {
  return F.deleteDoc(F.doc(db, 'orders', id));
}

export function saveSettings(settings) {
  return F.setDoc(F.doc(db, 'settings', 'main'), settings);
}
