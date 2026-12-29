import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { initializeApp, deleteApp } from "firebase/app";
import {
  getAuth,
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  sendEmailVerification,
} from "firebase/auth";
import {
  getFirestore,
  connectFirestoreEmulator,
  doc,
  getDoc,
  setDoc,
  terminate,
} from "firebase/firestore";
import { verify } from "./firebase-test.mjs";
const app = initializeApp({
  apiKey: "demo-only",
  projectId: "demo-english365",
});
const auth = getAuth(app),
  db = getFirestore(app);
connectAuthEmulator(auth, "http://127.0.0.1:9099");
connectFirestoreEmulator(db, "127.0.0.1", 8181);
try {
  const email = randomUUID() + "@example.com";
  const { user } = await createUserWithEmailAndPassword(
    auth,
    email,
    randomUUID(),
  );
  const own = doc(db, "englishUnlocked365", user.uid),
    other = doc(db, "englishUnlocked365", "another-owner");
  const denied = { code: "permission-denied" };
  await assert.rejects(getDoc(own), denied);
  await sendEmailVerification(user);
  await verify(email);
  await user.reload();
  await user.getIdToken(true);
  assert.equal((await getDoc(own)).exists(), false);
  await assert.rejects(getDoc(other), denied);
  await assert.rejects(setDoc(other, { rev: 1 }), denied);
  console.log("Verified owner-only access");
} finally {
  await terminate(db);
  await deleteApp(app);
}
