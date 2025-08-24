"use client";

import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { User, signOut as firebaseSignOut, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged } from 'firebase/auth';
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
        if (res.status === 401) {
            // This case can happen if the token is expired or invalid
            throw new Error("Authentication error. Please log in again.");
        }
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

  const updateUserData = useCallback(async (user: User | null) => {
    if (user) {
        setUser(user);
        const token = await user.getIdToken();
        try {
            const data = await fetchUserData(token);
            setIsPro(data.isPro);
            setAnalysisCount(data.analysisCount);
        } catch (error) {
            console.error("Could not fetch user data:", error);
            // In case of error, sign out the user to force a clean login
            await firebaseSignOut(auth);
            setUser(null);
            setIsPro(false);
            setAnalysisCount(0);
        }
    } else {
        setUser(null);
        setIsPro(false);
        setAnalysisCount(0);
    }
     setLoading(false);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setLoading(true);
      updateUserData(user);
    });
    return () => unsubscribe();
  }, [updateUserData]);


  const login = async (email: string, password: string):Promise<any> => {
    return signInWithEmailAndPassword(auth, email, password);
  }

  const signup = async (email: string, password: string):Promise<any> => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    // Create user document in Firestore. This user is now signed in.
    await createUser(userCredential.user.uid, userCredential.user.email);
    // We don't need to call updateUserData here because the onAuthStateChanged listener will fire
    return userCredential;
  }

  const logout = async () => {
    await firebaseSignOut(auth);
    router.push('/');
  };

  const forceRefresh = useCallback(() => {
    setLoading(true);
    if(auth.currentUser){
      updateUserData(auth.currentUser);
    } else {
      setLoading(false);
    }
  }, [updateUserData]);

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
