import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { collection, doc, limit, onSnapshot, query, where } from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';
import { REFERENCE_LEADERBOARD } from '../data/catalog';
import {
  ensureUserDocuments,
  fetchLeaderboardProfiles,
  mapNotification,
  mapReferral,
  mapTaskSubmission,
  mapTransaction,
  syncPendingReferralRewards,
} from '../services/airtimeflipService';
import {
  AppView,
  AuthMode,
  LanguageCode,
  NotificationRecord,
  PublicProfile,
  ReferralRecord,
  TaskSubmissionRecord,
  TransactionRecord,
  UserProfile,
} from '../types';

interface AppContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  authMode: AuthMode;
  setAuthMode: (mode: AuthMode) => void;
  openAuth: (mode: AuthMode) => void;
  authReady: boolean;
  firebaseUser: User | null;
  userProfile: UserProfile | null;
  taskSubmissions: TaskSubmissionRecord[];
  transactions: TransactionRecord[];
  referrals: ReferralRecord[];
  notifications: NotificationRecord[];
  leaderboard: (PublicProfile & { avatarUrl?: string })[];
  refreshLeaderboard: () => Promise<void>;
  capturedReferralCode: string;
  setCapturedReferralCode: (code: string) => void;
  signUpWithEmail: (params: {
    name: string;
    email: string;
    password: string;
    country: string;
    language: LanguageCode;
    referralCode?: string;
  }) => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  loginWithGoogle: (country?: string, language?: LanguageCode, referralCode?: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  toast: { message: string; type: 'success' | 'error' } | null;
  showToast: (message: string, type?: 'success' | 'error') => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'light';
    const saved = window.localStorage.getItem('airtimeflip_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const [activeView, setActiveView] = useState<AppView>('home');
  const [authMode, setAuthMode] = useState<AuthMode>('signup');
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [taskSubmissions, setTaskSubmissions] = useState<TaskSubmissionRecord[]>([]);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [referrals, setReferrals] = useState<ReferralRecord[]>([]);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [leaderboard, setLeaderboard] = useState<(PublicProfile & { avatarUrl?: string })[]>(REFERENCE_LEADERBOARD);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [capturedReferralCode, setCapturedReferralCode] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    const params = new URLSearchParams(window.location.search);
    return (params.get('ref') || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20);
  });

  const syncingReferralsRef = useRef(false);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 4000);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem('airtimeflip_theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const openAuth = useCallback((mode: AuthMode) => {
    setAuthMode(mode);
    setActiveView('auth');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const refreshLeaderboard = useCallback(async () => {
    if (!auth.currentUser) {
      setLeaderboard(REFERENCE_LEADERBOARD);
      return;
    }
    try {
      const liveProfiles = await fetchLeaderboardProfiles();
      const seenUids = new Set(liveProfiles.map((p) => p.uid));
      const merged = [
        ...liveProfiles,
        ...REFERENCE_LEADERBOARD.filter((r) => !seenUids.has(r.uid)),
      ].sort((a, b) => b.referralCount - a.referralCount || b.totalEarnings - a.totalEarnings);
      setLeaderboard(merged);
    } catch {
      setLeaderboard(REFERENCE_LEADERBOARD);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthReady(true);

      if (!user) {
        setUserProfile(null);
        setTaskSubmissions([]);
        setTransactions([]);
        setReferrals([]);
        setNotifications([]);
        setLeaderboard(REFERENCE_LEADERBOARD);
        return;
      }

      try {
        await ensureUserDocuments({
          uid: user.uid,
          name: user.displayName || user.email?.split('@')[0] || 'Member',
          email: user.email || '',
          country: 'Nigeria',
          language: 'en',
          referralCodeUsed: capturedReferralCode,
        });
        void refreshLeaderboard();
      } catch (err) {
        console.error('Profile initialization error:', err);
      }
    });

    return () => unsub();
  }, [capturedReferralCode, refreshLeaderboard]);

  const uid = firebaseUser?.uid;

  useEffect(() => {
    if (!authReady || !uid) return;

    const unsubUser = onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (snap.exists()) {
          setUserProfile(snap.data() as UserProfile);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, `users/${uid}`);
      }
    );

    const tasksQuery = query(
      collection(db, 'taskSubmissions'),
      where('userId', '==', uid),
      limit(50)
    );
    const unsubTasks = onSnapshot(
      tasksQuery,
      (snap) => {
        const items = snap.docs
          .map((d) => mapTaskSubmission(d.id, d.data() as Record<string, unknown>))
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setTaskSubmissions(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'taskSubmissions');
      }
    );

    const txQuery = query(
      collection(db, 'transactions'),
      where('userId', '==', uid),
      limit(60)
    );
    const unsubTx = onSnapshot(
      txQuery,
      (snap) => {
        const items = snap.docs
          .map((d) => mapTransaction(d.id, d.data() as Record<string, unknown>))
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setTransactions(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'transactions');
      }
    );

    const refQuery = query(
      collection(db, 'referrals'),
      where('referrerUid', '==', uid),
      limit(50)
    );
    const unsubRefs = onSnapshot(
      refQuery,
      (snap) => {
        const items = snap.docs
          .map((d) => mapReferral(d.id, d.data() as Record<string, unknown>))
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setReferrals(items);

        const hasUncredited = items.some((item) => !item.credited);
        if (hasUncredited && !syncingReferralsRef.current) {
          syncingReferralsRef.current = true;
          void syncPendingReferralRewards(uid, items)
            .then((count) => {
              if (count > 0) {
                showToast(`${count} verified referral reward${count > 1 ? 's' : ''} credited automatically.`);
                void refreshLeaderboard();
              }
            })
            .catch((err) => {
              console.error('Referral sync failed:', err);
            })
            .finally(() => {
              syncingReferralsRef.current = false;
            });
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'referrals');
      }
    );

    const notifQuery = query(
      collection(db, 'notifications'),
      where('userId', '==', uid),
      limit(40)
    );
    const unsubNotifs = onSnapshot(
      notifQuery,
      (snap) => {
        const items = snap.docs
          .map((d) => mapNotification(d.id, d.data() as Record<string, unknown>))
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setNotifications(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'notifications');
      }
    );

    return () => {
      unsubUser();
      unsubTasks();
      unsubTx();
      unsubRefs();
      unsubNotifs();
    };
  }, [authReady, uid, refreshLeaderboard, showToast]);

  const signUpWithEmail = useCallback(
    async (params: {
      name: string;
      email: string;
      password: string;
      country: string;
      language: LanguageCode;
      referralCode?: string;
    }) => {
      const cred = await createUserWithEmailAndPassword(auth, params.email.trim(), params.password);
      await updateProfile(cred.user, { displayName: params.name.trim() });
      const profile = await ensureUserDocuments({
        uid: cred.user.uid,
        name: params.name.trim(),
        email: params.email.trim(),
        country: params.country,
        language: params.language,
        referralCodeUsed: params.referralCode || capturedReferralCode,
      });
      setUserProfile(profile);
      setActiveView('dashboard');
      showToast('Account created. Welcome to AIRTIMEFLIP.');
    },
    [capturedReferralCode, showToast]
  );

  const loginWithEmail = useCallback(
    async (email: string, password: string) => {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      setActiveView('dashboard');
      showToast('Signed in successfully.');
    },
    [showToast]
  );

  const loginWithGoogle = useCallback(
    async (country = 'Nigeria', language: LanguageCode = 'en', referralCode?: string) => {
      const cred = await signInWithPopup(auth, googleProvider);
      const profile = await ensureUserDocuments({
        uid: cred.user.uid,
        name: cred.user.displayName || cred.user.email?.split('@')[0] || 'Member',
        email: cred.user.email || '',
        country,
        language,
        referralCodeUsed: referralCode || capturedReferralCode,
      });
      setUserProfile(profile);
      setActiveView('dashboard');
      showToast('Signed in with Google.');
    },
    [capturedReferralCode, showToast]
  );

  const resetPassword = useCallback(
    async (email: string) => {
      await sendPasswordResetEmail(auth, email.trim());
      showToast('Password reset link sent to your email.');
    },
    [showToast]
  );

  const logout = useCallback(async () => {
    await signOut(auth);
    setActiveView('home');
    showToast('You have been logged out.');
  }, [showToast]);

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        activeView,
        setActiveView,
        authMode,
        setAuthMode,
        openAuth,
        authReady,
        firebaseUser,
        userProfile,
        taskSubmissions,
        transactions,
        referrals,
        notifications,
        leaderboard,
        refreshLeaderboard,
        capturedReferralCode,
        setCapturedReferralCode,
        signUpWithEmail,
        loginWithEmail,
        loginWithGoogle,
        resetPassword,
        logout,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
