"use client";

import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { getAuth, onIdTokenChanged, User, signOut as firebaseSignOut, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { createUser } from '@/services/user-service';
import { Loader2 } from 'lucide-react';

type AuthContextType = {
  user: User | null;
  loading: boolean;
  isPro: boolean;
  analysisCount: number;
  login: (email: string, pass: string) => Promise<any>;
  signup: (email: string, pass: string) => Promise<any>;
  logout: () => void;
  forceRefresh: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function fetchUserData(token: string) {
    const res = await fetch('/api/user', {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) {
        throw new Error("Failed to fetch user data");
    }
    return res.json();
}

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPro, setIsPro] = useState(false);
  const [analysisCount, setAnalysisCount] = useState(0);
  const router = useRouter();

  const handleUser = useCallback(async (user: User | null) => {
    setLoading(true);
    if (user) {
        setUser(user);
        const token = await user.getIdToken();
        
        // Set token for server actions
        if (typeof window !== 'undefined') {
            document.cookie = `idToken=${token};path=/;max-age=3600`;
        }

        try {
            const data = await fetchUserData(token);
            setIsPro(data.isPro);
            setAnalysisCount(data.analysisCount);
        } catch (error) {
            console.error(error);
            // Keep local state but flag an error?
            setIsPro(false);
            setAnalysisCount(0);
        }

    } else {
        setUser(null);
        setIsPro(false);
        setAnalysisCount(0);
         if (typeof window !== 'undefined') {
            document.cookie = `idToken=;path=/;max-age=-1`;
        }
    }
    setLoading(false);
  }, []);

  const forceRefresh = useCallback(() => {
    if(auth.currentUser){
        handleUser(auth.currentUser)
    }
  }, [handleUser]);

  useEffect(() => {
    const unsubscribe = onIdTokenChanged(auth, handleUser);
    return () => unsubscribe();
  }, [handleUser]);


  const login = async (email: string, password: string):Promise<any> => {
    return signInWithEmailAndPassword(auth, email, password);
  }

  const signup = async (email: string, password: string):Promise<any> => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    // Create user document in Firestore
    await createUser(userCredential.user.uid, userCredential.user.email);
    return userCredential;
  }

  const logout = async () => {
    await firebaseSignOut(auth);
    router.push('/');
  };

  if (loading) {
      return (
          <div className="flex items-center justify-center min-h-screen bg-background">
              <Loader2 className="h-16 w-16 animate-spin text-primary" />
          </div>
      )
  }

  return (
    <AuthContext.Provider value={{ user, loading, isPro, analysisCount, login, signup, logout, forceRefresh }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Add this middleware interceptor for server actions
if (typeof window !== 'undefined') {
    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
        let [url, config] = args;

        if (typeof url === 'string' && url.startsWith('/')) {
             const idToken = await auth.currentUser?.getIdToken();
            if (idToken) {
                 config = {
                    ...config,
                    headers: {
                        ...config?.headers,
                        Authorization: `Bearer ${idToken}`,
                    },
                };
            }
        }
        return originalFetch(url, config);
    };
}
