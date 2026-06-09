import {
  addDoc,
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db, firebaseReady } from "../firebase/firebaseConfig";

export function getCurrentUserName(user, profile) {
  return (
    profile?.fullName ||
    user?.displayName ||
    user?.email?.split("@")[0] ||
    "Inspector"
  );
}

export async function saveInspection({
  uid,
  corrosionType,
  confidence,
  location,
  notes,
  modelSource,
}) {
  const now = new Date();
  const createdAtLabel = now.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const docRef = await addDoc(collection(db, "inspections"), {
    uid,
    corrosionType,
    confidence,
    location,
    notes,
    modelSource,
    createdAt: serverTimestamp(),
    createdAtLabel,
  });

  return {
    id: docRef.id,
    corrosionType,
    confidence,
    location,
    notes,
    modelSource,
    createdAtLabel,
  };
}

export function subscribeToInspections(uid, callback, maxLimit = 40) {
  if (!firebaseReady) {
    callback([]);
    return () => {};
  }

  const q = query(
    collection(db, "inspections"),
    where("uid", "==", uid),
    orderBy("createdAt", "desc"),
    limit(maxLimit)
  );

  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    callback(items);
  });
}

export function subscribeToRecentInspections(uid, callback) {
  return subscribeToInspections(uid, callback, 10);
}

export async function updateUserProfile(uid, fields) {
  await updateDoc(doc(db, "users", uid), fields);
}
