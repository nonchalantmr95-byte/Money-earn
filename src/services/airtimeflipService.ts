import {
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { PLATFORM_LABELS } from '../data/catalog';
import {
  LanguageCode,
  NotificationRecord,
  PublicProfile,
  ReferralRecord,
  SocialTaskItem,
  TaskSubmissionRecord,
  TransactionRecord,
  UserProfile,
} from '../types';

function generateReferralCode(name: string, uid: string): string {
  const cleanName = name.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 4) || 'FLIP';
  const suffix = uid.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 4) || '2026';
  return `${cleanName}${suffix}`.slice(0, 12);
}

function toMillis(ts: unknown): number {
  if (ts instanceof Timestamp) {
    return ts.toMillis();
  }
  if (ts && typeof ts === 'object' && 'seconds' in ts && typeof (ts as { seconds: number }).seconds === 'number') {
    return (ts as { seconds: number }).seconds * 1000;
  }
  return Date.now();
}

export async function ensureUserDocuments(params: {
  uid: string;
  name: string;
  email: string;
  country: string;
  language: LanguageCode;
  referralCodeUsed?: string;
}): Promise<UserProfile> {
  const userRef = doc(db, 'users', params.uid);
  let snap;
  try {
    snap = await getDoc(userRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `users/${params.uid}`);
  }

  if (snap.exists()) {
    return snap.data() as UserProfile;
  }

  const safeName = params.name.trim().slice(0, 64) || 'AirtimeFlip Member';
  const safeCountry = params.country.trim().slice(0, 64) || 'Nigeria';
  const ownReferralCode = generateReferralCode(safeName, params.uid);
  const cleanRefCode = (params.referralCodeUsed || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20);

  let referrerUid = '';
  if (cleanRefCode && cleanRefCode !== ownReferralCode) {
    try {
      const refQuery = query(
        collection(db, 'publicProfiles'),
        where('referralCode', '==', cleanRefCode),
        limit(1)
      );
      const refSnap = await getDocs(refQuery);
      if (!refSnap.empty) {
        const candidate = refSnap.docs[0].id;
        if (candidate !== params.uid) {
          referrerUid = candidate;
        }
      }
    } catch {
      // If lookup fails or code doesn't exist, continue signup without blocking user
      referrerUid = '';
    }
  }

  const batch = writeBatch(db);
  const newProfile: UserProfile = {
    uid: params.uid,
    name: safeName,
    email: params.email.trim().slice(0, 160),
    country: safeCountry,
    language: params.language,
    referralCode: ownReferralCode,
    referredBy: referrerUid ? cleanRefCode : '',
    totalBalance: 0,
    availableBalance: 0,
    totalEarnings: 0,
    referralEarnings: 0,
    totalReferrals: 0,
    completedTasksCount: 0,
    pendingTasksCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  batch.set(userRef, newProfile);

  const publicRef = doc(db, 'publicProfiles', params.uid);
  batch.set(publicRef, {
    uid: params.uid,
    displayName: safeName,
    country: safeCountry,
    referralCode: ownReferralCode,
    referralCount: 0,
    totalEarnings: 0,
    updatedAt: serverTimestamp(),
  });

  if (referrerUid) {
    const referralRef = doc(db, 'referrals', params.uid);
    batch.set(referralRef, {
      referrerUid,
      referredUid: params.uid,
      referredName: safeName,
      rewardAmount: 500,
      status: 'verified',
      credited: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  const welcomeNotifRef = doc(collection(db, 'notifications'));
  batch.set(welcomeNotifRef, {
    userId: params.uid,
    title: 'Welcome to AIRTIMEFLIP',
    message: 'Your account is active. Complete social tasks or share your referral link to earn.',
    category: 'system',
    read: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${params.uid}`);
  }

  return newProfile;
}

export async function updateUserPreferences(params: {
  uid: string;
  name: string;
  country: string;
  language: LanguageCode;
}): Promise<void> {
  const safeName = params.name.trim().slice(0, 64);
  const safeCountry = params.country.trim().slice(0, 64);
  if (safeName.length < 2) {
    throw new Error('Name must be at least 2 characters.');
  }

  const batch = writeBatch(db);
  batch.update(doc(db, 'users', params.uid), {
    name: safeName,
    country: safeCountry,
    language: params.language,
    updatedAt: serverTimestamp(),
  });
  batch.update(doc(db, 'publicProfiles', params.uid), {
    displayName: safeName,
    country: safeCountry,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${params.uid}`);
  }
}

export async function submitSocialTask(params: {
  uid: string;
  task: SocialTaskItem;
  handleSubmitted: string;
}): Promise<void> {
  const cleanHandle = params.handleSubmitted.trim().slice(0, 80);
  if (cleanHandle.length < 2) {
    throw new Error('Please enter your social handle or profile name.');
  }

  const submissionId = `${params.uid}_${params.task.id}`;
  const submissionRef = doc(db, 'taskSubmissions', submissionId);

  const batch = writeBatch(db);
  batch.set(submissionRef, {
    userId: params.uid,
    taskId: params.task.id,
    platform: params.task.platform,
    title: params.task.title.slice(0, 140),
    handleSubmitted: cleanHandle,
    rewardAmount: params.task.rewardAmount,
    status: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.update(doc(db, 'users', params.uid), {
    totalBalance: increment(params.task.rewardAmount),
    pendingTasksCount: increment(1),
    updatedAt: serverTimestamp(),
  });

  const notifRef = doc(collection(db, 'notifications'));
  batch.set(notifRef, {
    userId: params.uid,
    title: 'Task Submitted for Verification',
    message: `${params.task.title} (₦${params.task.rewardAmount.toLocaleString('en-NG')}) is pending verification.`,
    category: 'earning',
    read: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `taskSubmissions/${submissionId}`);
  }
}

export async function verifyAndClaimTask(params: {
  uid: string;
  submission: TaskSubmissionRecord;
  currentPendingCount: number;
}): Promise<void> {
  const batch = writeBatch(db);
  const submissionRef = doc(db, 'taskSubmissions', params.submission.id);

  batch.update(submissionRef, {
    status: 'completed',
    updatedAt: serverTimestamp(),
  });

  batch.update(doc(db, 'users', params.uid), {
    availableBalance: increment(params.submission.rewardAmount),
    totalEarnings: increment(params.submission.rewardAmount),
    completedTasksCount: increment(1),
    pendingTasksCount: params.currentPendingCount > 0 ? increment(-1) : 0,
    updatedAt: serverTimestamp(),
  });

  batch.update(doc(db, 'publicProfiles', params.uid), {
    totalEarnings: increment(params.submission.rewardAmount),
    updatedAt: serverTimestamp(),
  });

  const txRef = doc(collection(db, 'transactions'));
  const platformLabel = PLATFORM_LABELS[params.submission.platform]?.name || params.submission.platform;
  batch.set(txRef, {
    userId: params.uid,
    type: 'task_reward',
    amount: params.submission.rewardAmount,
    method: `${platformLabel} Task`,
    destination: params.submission.handleSubmitted.slice(0, 100),
    reference: `TSK-${Date.now().toString().slice(-6)}`,
    status: 'completed',
    createdAt: serverTimestamp(),
  });

  const notifRef = doc(collection(db, 'notifications'));
  batch.set(notifRef, {
    userId: params.uid,
    title: 'Task Reward Settled',
    message: `₦${params.submission.rewardAmount.toLocaleString('en-NG')} from "${params.submission.title}" is now available.`,
    category: 'earning',
    read: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `taskSubmissions/${params.submission.id}`);
  }
}

export async function syncPendingReferralRewards(
  uid: string,
  referrals: ReferralRecord[]
): Promise<number> {
  const uncredited = referrals.filter((r) => r.referrerUid === uid && !r.credited);
  if (uncredited.length === 0) return 0;

  const batch = writeBatch(db);
  const totalReward = uncredited.reduce((sum, item) => sum + item.rewardAmount, 0);

  for (const item of uncredited) {
    batch.update(doc(db, 'referrals', item.id), {
      credited: true,
      updatedAt: serverTimestamp(),
    });

    const txRef = doc(collection(db, 'transactions'));
    batch.set(txRef, {
      userId: uid,
      type: 'referral_reward',
      amount: item.rewardAmount,
      method: 'Referral Program',
      destination: item.referredName.slice(0, 100),
      reference: `REF-${item.id.slice(0, 6).toUpperCase()}`,
      status: 'completed',
      createdAt: serverTimestamp(),
    });

    const notifRef = doc(collection(db, 'notifications'));
    batch.set(notifRef, {
      userId: uid,
      title: 'Referral Bonus Credited',
      message: `You earned ₦${item.rewardAmount.toLocaleString('en-NG')} for inviting ${item.referredName}.`,
      category: 'referral',
      read: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  batch.update(doc(db, 'users', uid), {
    totalBalance: increment(totalReward),
    availableBalance: increment(totalReward),
    totalEarnings: increment(totalReward),
    referralEarnings: increment(totalReward),
    totalReferrals: increment(uncredited.length),
    updatedAt: serverTimestamp(),
  });

  batch.update(doc(db, 'publicProfiles', uid), {
    referralCount: increment(uncredited.length),
    totalEarnings: increment(totalReward),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'referrals');
  }

  return uncredited.length;
}

export async function processDeposit(params: {
  uid: string;
  amount: number;
  method: string;
  destination: string;
}): Promise<void> {
  if (params.amount < 100 || params.amount > 10000000) {
    throw new Error('Deposit amount must be between ₦100 and ₦10,000,000.');
  }

  const batch = writeBatch(db);
  batch.update(doc(db, 'users', params.uid), {
    totalBalance: increment(params.amount),
    availableBalance: increment(params.amount),
    updatedAt: serverTimestamp(),
  });

  const reference = `DEP-${Date.now().toString().slice(-6)}`;
  const txRef = doc(collection(db, 'transactions'));
  batch.set(txRef, {
    userId: params.uid,
    type: 'deposit',
    amount: params.amount,
    method: params.method.slice(0, 64),
    destination: params.destination.slice(0, 100),
    reference,
    status: 'completed',
    createdAt: serverTimestamp(),
  });

  const notifRef = doc(collection(db, 'notifications'));
  batch.set(notifRef, {
    userId: params.uid,
    title: 'Deposit Confirmed',
    message: `₦${params.amount.toLocaleString('en-NG')} added via ${params.method} (${reference}).`,
    category: 'transaction',
    read: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'transactions');
  }
}

export async function processWithdrawal(params: {
  uid: string;
  amount: number;
  availableBalance: number;
  method: string;
  destination: string;
}): Promise<void> {
  if (params.amount < 500) {
    throw new Error('Minimum withdrawal is ₦500.');
  }
  if (params.amount > params.availableBalance) {
    throw new Error('Insufficient available balance for this withdrawal.');
  }

  const batch = writeBatch(db);
  batch.update(doc(db, 'users', params.uid), {
    totalBalance: increment(-params.amount),
    availableBalance: increment(-params.amount),
    updatedAt: serverTimestamp(),
  });

  const reference = `WDR-${Date.now().toString().slice(-6)}`;
  const txRef = doc(collection(db, 'transactions'));
  batch.set(txRef, {
    userId: params.uid,
    type: 'withdrawal',
    amount: params.amount,
    method: params.method.slice(0, 64),
    destination: params.destination.slice(0, 100),
    reference,
    status: 'completed',
    createdAt: serverTimestamp(),
  });

  const notifRef = doc(collection(db, 'notifications'));
  batch.set(notifRef, {
    userId: params.uid,
    title: 'Withdrawal Processed',
    message: `₦${params.amount.toLocaleString('en-NG')} sent to ${params.destination} (${reference}).`,
    category: 'transaction',
    read: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'transactions');
  }
}

export async function markNotificationRead(notifId: string): Promise<void> {
  const batch = writeBatch(db);
  batch.update(doc(db, 'notifications', notifId), {
    read: true,
    updatedAt: serverTimestamp(),
  });
  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `notifications/${notifId}`);
  }
}

export async function markAllNotificationsRead(notifications: NotificationRecord[]): Promise<void> {
  const unread = notifications.filter((n) => !n.read);
  if (unread.length === 0) return;

  const batch = writeBatch(db);
  for (const item of unread.slice(0, 40)) {
    batch.update(doc(db, 'notifications', item.id), {
      read: true,
      updatedAt: serverTimestamp(),
    });
  }
  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, 'notifications');
  }
}

export async function fetchLeaderboardProfiles(): Promise<PublicProfile[]> {
  try {
    const q = query(
      collection(db, 'publicProfiles'),
      orderBy('referralCount', 'desc'),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as PublicProfile);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'publicProfiles');
  }
}

export function mapTaskSubmission(id: string, data: Record<string, unknown>): TaskSubmissionRecord {
  return {
    id,
    userId: String(data.userId || ''),
    taskId: String(data.taskId || ''),
    platform: data.platform as TaskSubmissionRecord['platform'],
    title: String(data.title || ''),
    handleSubmitted: String(data.handleSubmitted || ''),
    rewardAmount: Number(data.rewardAmount || 0),
    status: (data.status as TaskSubmissionRecord['status']) || 'pending',
    createdAtMs: toMillis(data.createdAt),
    updatedAtMs: toMillis(data.updatedAt),
  };
}

export function mapTransaction(id: string, data: Record<string, unknown>): TransactionRecord {
  return {
    id,
    userId: String(data.userId || ''),
    type: data.type as TransactionRecord['type'],
    amount: Number(data.amount || 0),
    method: String(data.method || ''),
    destination: String(data.destination || ''),
    reference: String(data.reference || ''),
    status: (data.status as 'completed' | 'pending') || 'completed',
    createdAtMs: toMillis(data.createdAt),
  };
}

export function mapReferral(id: string, data: Record<string, unknown>): ReferralRecord {
  return {
    id,
    referrerUid: String(data.referrerUid || ''),
    referredUid: String(data.referredUid || ''),
    referredName: String(data.referredName || ''),
    rewardAmount: Number(data.rewardAmount || 500),
    status: 'verified',
    credited: Boolean(data.credited),
    createdAtMs: toMillis(data.createdAt),
  };
}

export function mapNotification(id: string, data: Record<string, unknown>): NotificationRecord {
  return {
    id,
    userId: String(data.userId || ''),
    title: String(data.title || ''),
    message: String(data.message || ''),
    category: (data.category as NotificationRecord['category']) || 'system',
    read: Boolean(data.read),
    createdAtMs: toMillis(data.createdAt),
  };
}
