// مسؤولية واحدة: تهيئة Firebase عند وجود config.js حقيقي فقط.
// بدون config يعمل التطبيق في وضع معاينة محلي بهيكل فارغ، ولا يدّعي أن الدخول يعمل.
const SDK = "https://www.gstatic.com/firebasejs/10.14.1";

export async function loadFirebase() {
  let cfg;
  try {
    cfg = await import("./config.js");
  } catch {
    return null; // لا يوجد config.js بعد → معاينة محلية
  }
  if (!cfg.firebaseConfig || String(cfg.firebaseConfig.apiKey).includes("REPLACE")) return null;

  const [{ initializeApp }, authMod, fsMod] = await Promise.all([
    import(`${SDK}/firebase-app.js`),
    import(`${SDK}/firebase-auth.js`),
    import(`${SDK}/firebase-firestore.js`)
  ]);
  const app = initializeApp(cfg.firebaseConfig);
  return {
    ownerEmail: cfg.ownerEmail,
    auth: authMod.getAuth(app),
    db: fsMod.getFirestore(app),
    authMod,
    fsMod
  };
}
