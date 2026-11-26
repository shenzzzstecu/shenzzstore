import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabaseClient';

interface AdminAuthState {
  session: Session | null;
  /** true hanya jika session valid DAN user ada di tabel admins (dicek via RPC is_admin()). */
  isAdmin: boolean;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const AdminAuthCtx = createContext<AdminAuthState | null>(null);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  async function checkAdmin(currentSession: Session | null): Promise<boolean> {
    if (!currentSession) return false;
    const { data, error } = await supabase.rpc('is_admin');
    return !error && data === true;
  }

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(async ({ data }) => {
      const adminFlag = await checkAdmin(data.session);
      if (!mounted) return;
      setSession(data.session);
      setIsAdmin(adminFlag);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      setLoading(true);
      const adminFlag = await checkAdmin(newSession);
      if (!mounted) return;
      setSession(newSession);
      setIsAdmin(adminFlag);
      setLoading(false);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  async function signIn(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error ? error.message : null };
  }

  async function signOut() {
    await supabase.auth.signOut();
  }

  return (
    <AdminAuthCtx.Provider value={{ session, isAdmin, loading, signIn, signOut }}>
      {children}
    </AdminAuthCtx.Provider>
  );
}

export function useAdminAuth(): AdminAuthState {
  const ctx = useContext(AdminAuthCtx);
  if (!ctx) throw new Error('useAdminAuth harus dipakai di dalam <AdminAuthProvider>');
  return ctx;
}
