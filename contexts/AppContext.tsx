import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Transaction {
  id: string;
  type: 'debit' | 'credit';
  amount: number;
  merchant: string;
  category: 'food' | 'transport' | 'shopping' | 'entertainment' | 'health' | 'bills' | 'other' | 'income';
  date: string;
  utrNumber: string;
  note?: string;
  upiId?: string;
}

export interface Goal {
  id: string;
  name: string;
  type: 'emergency' | 'travel' | 'education' | 'custom';
  targetAmount: number;
  savedAmount: number;
  monthlyContribution: number;
  deadline?: string;
}

export interface UserProfile {
  name: string;
  phone: string;
  upiId: string;
  upiPin: string;
  avatar: string;
}

interface AppContextValue {
  isOnboarded: boolean;
  isAuthenticated: boolean;
  profile: UserProfile | null;
  balance: number;
  transactions: Transaction[];
  goals: Goal[];
  theme: 'light' | 'dark' | 'system';
  completeOnboarding: () => void;
  login: (profile: UserProfile) => void;
  logout: () => void;
  addTransaction: (tx: Omit<Transaction, 'id' | 'utrNumber' | 'date'>) => Transaction;
  addGoal: (goal: Omit<Goal, 'id'>) => void;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  addBalance: (amount: number) => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  resetData: () => void;
  changePin: (newPin: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_KEYS = {
  onboarded: 'pp_onboarded',
  profile: 'pp_profile',
  balance: 'pp_balance',
  transactions: 'pp_transactions',
  goals: 'pp_goals',
  theme: 'pp_theme',
};

function generateId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

function generateUTR() {
  return 'UTR' + Date.now().toString().slice(-10) + Math.random().toString(36).substr(2, 4).toUpperCase();
}

const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx001',
    type: 'credit',
    amount: 45000,
    merchant: 'Salary Credit',
    category: 'income',
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    utrNumber: 'UTR3045678901AB',
    upiId: 'employer@pocket',
  },
  {
    id: 'tx002',
    type: 'debit',
    amount: 850,
    merchant: 'Swiggy',
    category: 'food',
    date: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    utrNumber: 'UTR2045678902CD',
    upiId: 'swiggy@pocket',
    note: 'Dinner order',
  },
  {
    id: 'tx003',
    type: 'debit',
    amount: 1200,
    merchant: 'Ola Cabs',
    category: 'transport',
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    utrNumber: 'UTR1045678903EF',
    upiId: 'ola@pocket',
  },
  {
    id: 'tx004',
    type: 'debit',
    amount: 2999,
    merchant: 'Amazon',
    category: 'shopping',
    date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    utrNumber: 'UTR9045678904GH',
    upiId: 'amazon@pocket',
  },
  {
    id: 'tx005',
    type: 'debit',
    amount: 499,
    merchant: 'Netflix',
    category: 'entertainment',
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    utrNumber: 'UTR8045678905IJ',
    upiId: 'netflix@pocket',
  },
  {
    id: 'tx006',
    type: 'credit',
    amount: 5000,
    merchant: 'Rahul Kumar',
    category: 'income',
    date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    utrNumber: 'UTR7045678906KL',
    upiId: 'rahul@pocket',
    note: 'Monthly rent share',
  },
  {
    id: 'tx007',
    type: 'debit',
    amount: 350,
    merchant: 'PharmEasy',
    category: 'health',
    date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    utrNumber: 'UTR6045678907MN',
    upiId: 'pharmeasy@pocket',
  },
  {
    id: 'tx008',
    type: 'debit',
    amount: 1500,
    merchant: 'Electricity Bill',
    category: 'bills',
    date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
    utrNumber: 'UTR5045678908OP',
    note: 'BESCOM monthly bill',
  },
  {
    id: 'tx009',
    type: 'debit',
    amount: 650,
    merchant: 'Zomato',
    category: 'food',
    date: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(),
    utrNumber: 'UTR4045678909QR',
    upiId: 'zomato@pocket',
  },
  {
    id: 'tx010',
    type: 'debit',
    amount: 4500,
    merchant: 'Myntra',
    category: 'shopping',
    date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    utrNumber: 'UTR3045678910ST',
    upiId: 'myntra@pocket',
  },
  {
    id: 'tx011',
    type: 'debit',
    amount: 800,
    merchant: 'Metro Card Recharge',
    category: 'transport',
    date: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
    utrNumber: 'UTR2045678911UV',
  },
  {
    id: 'tx012',
    type: 'credit',
    amount: 2000,
    merchant: 'Priya Singh',
    category: 'income',
    date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    utrNumber: 'UTR1045678912WX',
    upiId: 'priya@pocket',
    note: 'Movie tickets split',
  },
];

const INITIAL_GOALS: Goal[] = [
  {
    id: 'goal001',
    name: 'Emergency Fund',
    type: 'emergency',
    targetAmount: 100000,
    savedAmount: 35000,
    monthlyContribution: 5000,
  },
  {
    id: 'goal002',
    name: 'Goa Trip',
    type: 'travel',
    targetAmount: 30000,
    savedAmount: 12000,
    monthlyContribution: 3000,
  },
];

export function AppProvider({ children }: { children: ReactNode }) {
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [balance, setBalance] = useState(87350);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [goals, setGoals] = useState<Goal[]>(INITIAL_GOALS);
  const [theme, setThemeState] = useState<'light' | 'dark' | 'system'>('system');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    loadState();
  }, []);

  async function loadState() {
    try {
      const [onboarded, savedProfile, savedBalance, savedTxs, savedGoals, savedTheme] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.onboarded),
        AsyncStorage.getItem(STORAGE_KEYS.profile),
        AsyncStorage.getItem(STORAGE_KEYS.balance),
        AsyncStorage.getItem(STORAGE_KEYS.transactions),
        AsyncStorage.getItem(STORAGE_KEYS.goals),
        AsyncStorage.getItem(STORAGE_KEYS.theme),
      ]);

      if (onboarded === 'true') setIsOnboarded(true);
      if (savedProfile) {
        const p = JSON.parse(savedProfile) as UserProfile;
        setProfile(p);
        setIsAuthenticated(true);
      }
      if (savedBalance) setBalance(parseFloat(savedBalance));
      if (savedTxs) setTransactions(JSON.parse(savedTxs));
      if (savedGoals) setGoals(JSON.parse(savedGoals));
      if (savedTheme) setThemeState(savedTheme as 'light' | 'dark' | 'system');
    } catch (e) {
      console.error('Failed to load state', e);
    }
    setLoaded(true);
  }

  async function saveTransactions(txs: Transaction[]) {
    await AsyncStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(txs));
  }

  async function saveGoals(g: Goal[]) {
    await AsyncStorage.setItem(STORAGE_KEYS.goals, JSON.stringify(g));
  }

  const completeOnboarding = async () => {
    setIsOnboarded(true);
    await AsyncStorage.setItem(STORAGE_KEYS.onboarded, 'true');
  };

  const login = async (p: UserProfile) => {
    setProfile(p);
    setIsAuthenticated(true);
    await AsyncStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(p));
  };

  const logout = async () => {
    setIsAuthenticated(false);
    setProfile(null);
    await AsyncStorage.removeItem(STORAGE_KEYS.profile);
  };

  const addTransaction = (tx: Omit<Transaction, 'id' | 'utrNumber' | 'date'>): Transaction => {
    const newTx: Transaction = {
      ...tx,
      id: generateId(),
      utrNumber: generateUTR(),
      date: new Date().toISOString(),
    };
    const newBalance = tx.type === 'debit' ? balance - tx.amount : balance + tx.amount;
    setBalance(newBalance);
    AsyncStorage.setItem(STORAGE_KEYS.balance, newBalance.toString());
    const updated = [newTx, ...transactions];
    setTransactions(updated);
    saveTransactions(updated);
    return newTx;
  };

  const addBalance = (amount: number) => {
    const newBalance = balance + amount;
    setBalance(newBalance);
    AsyncStorage.setItem(STORAGE_KEYS.balance, newBalance.toString());
    const newTx: Transaction = {
      id: generateId(),
      type: 'credit',
      amount,
      merchant: 'Added Money',
      category: 'income',
      date: new Date().toISOString(),
      utrNumber: generateUTR(),
      note: 'Added via Wallet',
    };
    const updated = [newTx, ...transactions];
    setTransactions(updated);
    saveTransactions(updated);
  };

  const addGoal = (goal: Omit<Goal, 'id'>) => {
    const newGoal: Goal = { ...goal, id: generateId() };
    const updated = [...goals, newGoal];
    setGoals(updated);
    saveGoals(updated);
  };

  const updateGoal = (id: string, updates: Partial<Goal>) => {
    const updated = goals.map(g => g.id === id ? { ...g, ...updates } : g);
    setGoals(updated);
    saveGoals(updated);
  };

  const deleteGoal = (id: string) => {
    const updated = goals.filter(g => g.id !== id);
    setGoals(updated);
    saveGoals(updated);
  };

  const setTheme = async (t: 'light' | 'dark' | 'system') => {
    setThemeState(t);
    await AsyncStorage.setItem(STORAGE_KEYS.theme, t);
  };

  const changePin = async (newPin: string) => {
    if (profile) {
      const updated = { ...profile, upiPin: newPin };
      setProfile(updated);
      await AsyncStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(updated));
    }
  };

  const resetData = async () => {
    setBalance(87350);
    setTransactions(INITIAL_TRANSACTIONS);
    setGoals(INITIAL_GOALS);
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.balance,
      STORAGE_KEYS.transactions,
      STORAGE_KEYS.goals,
    ]);
  };

  const value = useMemo(() => ({
    isOnboarded,
    isAuthenticated,
    profile,
    balance,
    transactions,
    goals,
    theme,
    completeOnboarding,
    login,
    logout,
    addTransaction,
    addGoal,
    updateGoal,
    deleteGoal,
    addBalance,
    setTheme,
    resetData,
    changePin,
  }), [isOnboarded, isAuthenticated, profile, balance, transactions, goals, theme]);

  if (!loaded) return null;

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
