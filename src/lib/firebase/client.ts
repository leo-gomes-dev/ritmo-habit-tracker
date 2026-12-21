import { getAnalytics, isSupported } from "firebase/analytics";
import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

interface FirebaseClient {
  app: FirebaseApp;
  auth: Auth;
  firestore: Firestore;
}

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyAWD6FbeQNn3K4Nhbotuwo9iG-E3F3gKWk",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "ritmo-8dddf.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "ritmo-8dddf",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "ritmo-8dddf.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "250486309981",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:250486309981:web:bfe1d11eef06d15423b9b4",
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-WJERRL3F8B",
};

let client: FirebaseClient | null = null;
let analyticsPromise: Promise<void> | null = null;

export function getFirebaseClient(): FirebaseClient {
  if (typeof window === "undefined") throw new Error("Firebase só pode ser iniciado no navegador.");
  if (client) return client;

  const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  client = { app, auth: getAuth(app), firestore: getFirestore(app) };

  if (!analyticsPromise) {
    analyticsPromise = isSupported()
      .then((supported) => {
        if (supported) getAnalytics(app);
      })
      .catch(() => undefined);
  }

  return client;
}
