
"use client";

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';

export type Currency = 'USD' | 'EUR' | 'PEN';

interface CurrencyContextType {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export const CurrencyProvider = ({ children }: { children: ReactNode }) => {
  const [currency, setCurrencyState] = useState<Currency>('PEN');
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const storedCurrency = localStorage.getItem('app-currency') as Currency;
    if (storedCurrency) {
      setCurrencyState(storedCurrency);
    }
    setIsInitialized(true);
  }, []);

  const setCurrency = (newCurrency: Currency) => {
    setCurrencyState(newCurrency);
    if(typeof window !== 'undefined') {
        localStorage.setItem('app-currency', newCurrency);
    }
  };
  
  const value = { currency, setCurrency };

  return (
    <CurrencyContext.Provider value={value}>
      {isInitialized ? children : null}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = (): CurrencyContextType => {
  const context = useContext(CurrencyContext);
  if (context === undefined) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};
