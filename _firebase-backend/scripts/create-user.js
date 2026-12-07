// Creates a login. Usage:
//   node scripts/create-user.js admin  owner@email.com  Password123  "Owner Name"
//   node scripts/create-user.js site   manager@email.com Password123 "Manager Name" ramapuram
// Needs serviceAccountKey.json in the project root.
const admin = require('firebase-admin');
admin.initializeApp({ credential: admin.credential.cert(require('../serviceAccountKey.json')) });
const [role, email, password, name, siteId] = process.argv.slice(2);
if (!['admin', 'site'].includes(role) || !email || !password || !name || (role === 'site' && !siteId)) {
  console.error('Usage: node scripts/create-user.js <admin|site> <email> <password> "<name>" [siteId]'); process.exit(1);
}
(async () => {
  const u = await admin.auth().createUser({ email, password, displayName: name });
  await admin.firestore().doc(`users/${u.uid}`).set({ name, role, ...(role === 'site' ? { siteId } : {}) });
  console.log(`Created ${role} login for ${email}`);
})().catch((e) => { console.error(e.message); process.exit(1); });
