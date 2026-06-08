import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db, firebaseReady } from "../firebase/firebaseConfig";

const AuthContext = createContext({
  firebaseReady: false,
  user: null,
  profile: null,
  loading: true,
  logout: async () => {},
  refreshProfile: () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!firebaseReady) {
      setLoading(false);
      return undefined;
    }

    return onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser || null);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!firebaseReady || !user?.uid) {
      setProfile(null);
      return undefined;
    }

    const profileRef = doc(db, "users", user.uid);
    return onSnapshot(profileRef, (snapshot) => {
      if (snapshot.exists()) {
        setProfile({ id: snapshot.id, ...snapshot.data() });
      } else {
        setProfile(null);
      }
    });
  }, [user?.uid]);

  const value = useMemo(
    () => ({
      firebaseReady,
      user,
      profile,
      loading,
      logout: () => signOut(auth),
      refreshProfile: () => {},
    }),
    [profile, user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
