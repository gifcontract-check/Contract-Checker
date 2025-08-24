"use client";

import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';

const FREE_ANALYSIS_LIMIT = 5;

type SubscriptionContextType = {
  isPro: boolean;
  setIsPro: (isPro: boolean) => void;
  analysisCount: number;
  incrementAnalysisCount: () => void;
  resetAnalysisCount: () => void;
};

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export const SubscriptionProvider = ({ children }: { children: React.ReactNode }) => {
  const [isPro, setIsPro] = useState(false);
  const [analysisCount, setAnalysisCount] = useState(0);

  useEffect(() => {
    try {
      const proStatus = localStorage.getItem('isPro') === 'true';
      const count = parseInt(localStorage.getItem('analysisCount') || '0', 10);
      setIsPro(proStatus);
      setAnalysisCount(count);
    } catch (error) {
        console.error("Failed to access localStorage", error);
    }
  }, []);

  const handleSetIsPro = useCallback((status: boolean) => {
    try {
        localStorage.setItem('isPro', status.toString());
        setIsPro(status);
        if (status) {
            // If user becomes pro, we can reset their free count
            localStorage.setItem('analysisCount', '0');
            setAnalysisCount(0);
        }
    } catch (error) {
        console.error("Failed to access localStorage", error);
    }
  }, []);

  const incrementAnalysisCount = useCallback(() => {
    try {
        if (!isPro && analysisCount < FREE_ANALYSIS_LIMIT) {
            const newCount = analysisCount + 1;
            localStorage.setItem('analysisCount', newCount.toString());
            setAnalysisCount(newCount);
        }
    } catch (error) {
        console.error("Failed to access localStorage", error);
    }
  }, [isPro, analysisCount]);

  const resetAnalysisCount = useCallback(() => {
    try {
        localStorage.setItem('analysisCount', '0');
        setAnalysisCount(0);
    } catch (error) {
        console.error("Failed to access localStorage", error);
    }
  }, []);

  return (
    <SubscriptionContext.Provider value={{ isPro, setIsPro: handleSetIsPro, analysisCount, incrementAnalysisCount, resetAnalysisCount }}>
      {children}
    </SubscriptionContext.Provider>
  );
};

export const useSubscription = () => {
  const context = useContext(SubscriptionContext);
  if (context === undefined) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  return context;
};
