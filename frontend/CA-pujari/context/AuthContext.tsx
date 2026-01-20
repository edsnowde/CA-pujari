"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, getIdToken, User as FirebaseUser } from "firebase/auth";
import { apiRequest } from "@/lib/api";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore"


type UserProfile = {
  name: string;
  email: string;
  role: string; // "admin" | "user"
};

type AuthContextType = {
  firebaseUser: FirebaseUser | null;
  profile: UserProfile | null;
  loading: boolean;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({
  firebaseUser: null,
  profile: null,
  loading: true,
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        // First try to read user profile from Firestore client-side document
        try {
          const udoc = await getDoc(doc(db, "users", user.uid))
          if (udoc.exists()) {
            const d = udoc.data()
            setProfile({
              name: (d.name as string) || user.displayName || "",
              email: (d.email as string) || user.email || "",
              role: (d.role as string) || "user",
            })
            setLoading(false)
            return
          }
        } catch (err) {
          // continue to backend fallback
          console.error("Failed to read Firestore user doc", err)
        }

        // Fallback: fetch backend profile using api helper so request goes to backend
        try {
          const data = await apiRequest('/users/profile');
          setProfile({
            name: data.name || user.displayName || "",
            email: data.email || user.email || "",
            role: data.role || "user",
          });
        } catch (err) {
          setProfile({
            name: user.displayName || "",
            email: user.email || "",
            role: "user",
          });
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const signOut = async () => {
    try {
      // notify backend (optional) to clear server session
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch (e) {
      // ignore network errors
    }
    await auth.signOut();
    try {
      localStorage.removeItem('user')
      localStorage.removeItem('token')
    } catch (e) {}
    setProfile(null);
    setFirebaseUser(null);
  };

  return (
    <AuthContext.Provider value={{ firebaseUser, profile, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
