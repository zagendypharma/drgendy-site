// مسؤولية واحدة: لوحة موافقات الطبيب (طلبات معلقة، قبول/رفض، قائمة المعتمدين).
// لا تعمل إلا لحساب المالك؛ قواعد Firestore تمنع غيره من الكتابة أصلًا.
export async function listPending(fb) {
  const { collection, getDocs, query, where } = fb.fsMod;
  const snap = await getDocs(query(collection(fb.db, "accessRequests"), where("status", "==", "pending")));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function listApproved(fb) {
  const { collection, getDocs, query, where } = fb.fsMod;
  const snap = await getDocs(query(collection(fb.db, "approvedUsers"), where("status", "==", "approved")));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function decide(fb, request, approve) {
  const { doc, setDoc, updateDoc, serverTimestamp } = fb.fsMod;
  const status = approve ? "approved" : "rejected";
  await setDoc(doc(fb.db, "approvedUsers", request.uid), {
    uid: request.uid,
    email: request.email || "",
    displayName: request.displayName || "",
    status,
    decidedAt: serverTimestamp()
  });
  await updateDoc(doc(fb.db, "accessRequests", request.uid), { status, decidedAt: serverTimestamp() });
}
