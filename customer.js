import { firebaseConfig } from './firebase-config.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js';
import { getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail, signOut } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js';
import { getFirestore, doc, getDoc, setDoc } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';
const app = initializeApp(firebaseConfig), auth = getAuth(app), db = getFirestore(app);
const local = () => { try { return JSON.parse(localStorage.getItem('fdr-saved')) || []; } catch { return []; } };
const keep = v => { try { localStorage.setItem('fdr-saved', JSON.stringify(v)); } catch {} };
const user = new Promise(done => { const off = onAuthStateChanged(auth, u => { done(u); off(); }); });
const ref = u => doc(db, 'customers', u.uid);
export async function pull() {
  const u = await user;
  if (!u) return;
  const s = await getDoc(ref(u));
  if (s.exists()) keep(s.data().saved || []);
}
export async function push(saved) {
  if (auth.currentUser) await setDoc(ref(auth.currentUser), { saved }, { merge: true });
}
const form = document.getElementById('customer-form');
if (form) {
  const $ = id => document.getElementById(id);
  const msg = t => $('cmsg').textContent = t;
  const after = async (u, extra = {}) => {
    const s = await getDoc(ref(u));
    const saved = [...new Set([...(s.data()?.saved || []), ...local()])];
    await setDoc(ref(u), { email: u.email, saved, ...extra }, { merge: true });
    keep(saved);
  };
  onAuthStateChanged(auth, u => { form.hidden = !!u; $('me').hidden = !u; $('who').textContent = u ? u.email : ''; });
  let signup = false;
  $('toggle').onclick = () => {
    signup = !signup;
    $('signup-fields').hidden = !signup; $('register').hidden = !signup;
    $('loginbtn').hidden = signup; $('forgot').hidden = signup;
    $('toggle').textContent = signup ? 'Login par wapas jayein' : 'Create account';
    msg('');
  };
  form.onsubmit = async e => {
    e.preventDefault();
    if (signup) return $('register').click();
    try { const c = await signInWithEmailAndPassword(auth, $('cemail').value, $('cpass').value); await after(c.user); msg(''); }
    catch { msg('Login nahi hua. Email/password check karein.'); }
  };
  $('register').onclick = async () => {
    const name = $('cname').value.trim(), phone = $('cphone').value.trim();
    if (!name || phone.replace(/\D/g, '').length < 10) return msg('Naya account: naam aur 10 digit mobile number bharein.');
    if (!form.reportValidity()) return;
    try { const c = await createUserWithEmailAndPassword(auth, $('cemail').value, $('cpass').value); await after(c.user, { name, phone }); msg(''); }
    catch (err) { msg(err.code === 'auth/email-already-in-use' ? 'Is email se account hai, Login karein.' : 'Account nahi bana. Password kam se kam 6 akshar ka rakhein.'); }
  };
  $('forgot').onclick = () => sendPasswordResetEmail(auth, $('cemail').value).then(() => msg('Reset email bhej diya.')).catch(() => msg('Pehle apna email likhein.'));
  // logout par is phone se saved list hata do
  $('clogout').onclick = async () => { await signOut(auth); keep([]); };
}
