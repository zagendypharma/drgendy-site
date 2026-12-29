// مسؤولية واحدة: تسجيل دخول Google وحالة الاعتماد (allowlist بموافقة الطبيب).
// الحالات: signed-out | pending | approved | rejected | admin
export async function signInWithGoogle(fb) {
  const provider = new fb.authMod.GoogleAuthProvider();
  await fb.authMod.signInWithPopup(fb.auth, provider);
}

export async function signOut(fb) {
  await fb.authMod.signOut(fb.auth);
}

// يحدد حالة المستخدم، وينشئ طلب وصول عند أول دخول لغير المعتمدين.
export async function resolveAccess(fb, user) {
  if (!user) return { state: "signed-out" };
  if (user.email && fb.ownerEmail && user.email.toLowerCase() === fb.ownerEmail.toLowerCase()) {
    return { state: "admin", user };
  }
  const { doc, getDoc, setDoc, serverTimestamp } = fb.fsMod;
  const approvedSnap = await getDoc(doc(fb.db, "approvedUsers", user.uid));
  if (approvedSnap.exists()) {
    const status = approvedSnap.data().status;
    if (status === "approved") return { state: "approved", user };
    if (status === "rejected") return { state: "rejected", user };
  }
  const reqRef = doc(fb.db, "accessRequests", user.uid);
  const reqSnap = await getDoc(reqRef);
  if (!reqSnap.exists()) {
    await setDoc(reqRef, {
      uid: user.uid,
      email: user.email || "",
      displayName: user.displayName || "",
      status: "pending",
      createdAt: serverTimestamp()
    });
  } else if (reqSnap.data().status === "rejected") {
    return { state: "rejected", user };
  }
  return { state: "pending", user };
}
