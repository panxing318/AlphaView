import { useState, useEffect, useCallback } from "react";
import type { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export interface AuthState {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isPro: boolean;
}

const STORAGE_KEY = "alphaview_pro_state";

function loadProState(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "pro";
  } catch {
    return false;
  }
}

function saveProState(isPro: boolean) {
  try {
    if (isPro) {
      localStorage.setItem(STORAGE_KEY, "pro");
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // noop
  }
}

export function useAuth(): AuthState & {
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string) => Promise<{ error: string | null; needsConfirmation: boolean }>;
  signOut: () => Promise<void>;
  upgradeToPro: () => void;
} {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPro, setIsPro] = useState(() => loadProState());

  useEffect(() => {
    // Initial session check — call setLoading(false) immediately, don't wait
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setUser(data.session?.user ?? null);
      setLoading(false);
    });

    // Auth state listener — callback must be synchronous (no async/await)
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setUser(newSession?.user ?? null);
    });

    return () => {
      data.subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { error: error.message };
      return { error: null };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "登录失败" };
    }
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    try {
      const { error, data } = await supabase.auth.signUp({ email, password });
      if (error) return { error: error.message, needsConfirmation: false };

      // If user is created but not confirmed (email verification), tell the UI
      const needsConfirmation = data.user?.identities?.length === 0 || !data.session;
      return { error: null, needsConfirmation };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "注册失败", needsConfirmation: false };
    }
  }, []);

  const signOut = useCallback(async () => {
    setIsPro(false);
    saveProState(false);
    await supabase.auth.signOut();
  }, []);

  const upgradeToPro = useCallback(() => {
    setIsPro(true);
    saveProState(true);
  }, []);

  return { user, session, loading, isPro, signIn, signUp, signOut, upgradeToPro };
}