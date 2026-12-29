import { initializeApp, getApps } from "firebase/app";
import { getAuth, connectAuthEmulator } from "firebase/auth";
import {
  getFirestore,
  connectFirestoreEmulator,
  doc,
} from "firebase/firestore";
const settings = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};
const local =
  typeof window !== "undefined" &&
  window.location.hostname === "127.0.0.1" &&
  process.env.NEXT_PUBLIC_USE_EMULATORS === "true";
const config = local
  ? {
      apiKey: "demo-only",
      projectId: "demo-english365",
      appId: "demo-english365",
      authDomain: "demo-english365.firebaseapp.com",
    }
  : settings;
const existing = getApps().find((a) => a.name === "english365");
const app =
  typeof window !== "undefined" && Object.values(config).every(Boolean)
    ? (existing ?? initializeApp(config, "english365"))
    : null;
export const auth = app ? getAuth(app) : null;
const db = app ? getFirestore(app) : null;
if (local && auth && db && !existing) {
  connectAuthEmulator(auth, "http://127.0.0.1:9099");
  connectFirestoreEmulator(db, "127.0.0.1", 8181);
}
export function learner(uid: string) {
  if (!db || !auth?.currentUser?.emailVerified || uid !== auth.currentUser.uid)
    throw Error("Sign in required");
  return doc(db, "englishUnlocked365", uid);
}
