// frontend/CA-pujari/lib/firebase.ts

import { initializeApp, getApps, getApp } from "firebase/app"
import { getAuth } from "firebase/auth"
import { getFirestore } from "firebase/firestore"

const firebaseConfig = {
  apiKey: "AIzaSyCFUVTZ9i8vW0Iwtx_ixx2yKgLhxxYH3bA",
  authDomain: "ca-p1-80128.firebaseapp.com",
  projectId: "ca-p1-80128",
  storageBucket: "ca-p1-80128.appspot.com",
  messagingSenderId: "1091666842034",
  appId: "1:1091666842034:web:dd29bc9411e94e905654ab",
  measurementId: "G-R13D1S2C08",
}

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp()



export const auth = getAuth(app)
export const db = getFirestore(app)

export default app

// 🔥 expose auth for debugging (Swagger token, admin testing)
if (typeof window !== "undefined") {
  // @ts-ignore
  window.__FIREBASE_AUTH__ = auth
}
