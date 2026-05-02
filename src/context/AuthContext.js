import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

import { getProfileRequest, loginRequest, registerRequest } from "../api/authApi";
import { readJson, removeValue, saveJson } from "../storage/localStorage";
import { storageKeys } from "../storage/storageKeys";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const storedSession = await readJson(storageKeys.authSession);
        if (!storedSession?.token) {
          setAuthLoading(false);
          return;
        }

        try {
          const profileResponse = await getProfileRequest(storedSession.token);
          const nextSession = {
            token: storedSession.token,
            user: profileResponse.user,
          };
          setSession(nextSession);
          await saveJson(storageKeys.authSession, nextSession);
        } catch (_error) {
          await removeValue(storageKeys.authSession);
        }
      } finally {
        setAuthLoading(false);
      }
    };

    restoreSession();
  }, []);

  const persistSession = async (nextSession) => {
    setSession(nextSession);
    await saveJson(storageKeys.authSession, nextSession);
  };

  const login = async (payload) => {
    setAuthError("");
    const data = await loginRequest(payload);
    await persistSession(data);
  };

  const register = async (payload) => {
    setAuthError("");
    const data = await registerRequest(payload);
    await persistSession(data);
  };

  const logout = async () => {
    setSession(null);
    await removeValue(storageKeys.authSession);
  };

  const value = useMemo(
    () => ({
      session,
      token: session?.token || "",
      user: session?.user || null,
      authLoading,
      authError,
      isAuthenticated: Boolean(session?.token),
      setAuthError,
      login,
      logout,
      register,
    }),
    [authError, authLoading, session]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
