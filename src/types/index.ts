export type LanguageCode = 'en' | 'fr' | 'yo' | 'ig' | 'ha' | 'pid';

export type SocialPlatform = 'tiktok' | 'instagram' | 'facebook' | 'x' | 'telegram' | 'whatsapp';

export type TaskStatus = 'pending' | 'completed';

export type TransactionType = 'deposit' | 'withdrawal' | 'task_reward' | 'referral_reward';

export type NotificationCategory = 'earning' | 'referral' | 'transaction' | 'system';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  country: string;
  language: LanguageCode;
  referralCode: string;
  referredBy: string;
  totalBalance: number;
  availableBalance: number;
  totalEarnings: number;
  referralEarnings: number;
  totalReferrals: number;
  completedTasksCount: number;
  pendingTasksCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PublicProfile {
  uid: string;
  displayName: string;
  country: string;
  referralCode: string;
  referralCount: number;
  totalEarnings: number;
  updatedAt?: unknown;
}

export interface SocialTaskItem {
  id: string;
  platform: SocialPlatform;
  title: string;
  accountHandle: string;
  description: string;
  rewardAmount: number;
  actionUrl: string;
  estimatedTime: string;
}

export interface TaskSubmissionRecord {
  id: string;
  userId: string;
  taskId: string;
  platform: SocialPlatform;
  title: string;
  handleSubmitted: string;
  rewardAmount: number;
  status: TaskStatus;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface TransactionRecord {
  id: string;
  userId: string;
  type: TransactionType;
  amount: number;
  method: string;
  destination: string;
  reference: string;
  status: 'completed' | 'pending';
  createdAtMs: number;
}

export interface ReferralRecord {
  id: string;
  referrerUid: string;
  referredUid: string;
  referredName: string;
  rewardAmount: number;
  status: 'verified';
  credited: boolean;
  createdAtMs: number;
}

export interface NotificationRecord {
  id: string;
  userId: string;
  title: string;
  message: string;
  category: NotificationCategory;
  read: boolean;
  createdAtMs: number;
}

export type AppView = 'home' | 'auth' | 'dashboard' | 'tasks' | 'referrals' | 'wallet' | 'profile';
export type AuthMode = 'login' | 'signup' | 'reset';
