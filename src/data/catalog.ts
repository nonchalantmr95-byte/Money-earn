import { LanguageCode, SocialPlatform, SocialTaskItem } from '../types';

export const COUNTRIES: { name: string; code: string; dialCode: string }[] = [
  { name: 'Nigeria', code: 'NG', dialCode: '+234' },
  { name: 'Ghana', code: 'GH', dialCode: '+233' },
  { name: 'Kenya', code: 'KE', dialCode: '+254' },
  { name: 'South Africa', code: 'ZA', dialCode: '+27' },
  { name: 'United Kingdom', code: 'GB', dialCode: '+44' },
  { name: 'United States', code: 'US', dialCode: '+1' },
  { name: 'Canada', code: 'CA', dialCode: '+1' },
  { name: 'Cameroon', code: 'CM', dialCode: '+237' },
];

export const LANGUAGES: { code: LanguageCode; label: string; nativeName: string }[] = [
  { code: 'en', label: 'English', nativeName: 'English' },
  { code: 'pid', label: 'Nigerian Pidgin', nativeName: 'Pidgin' },
  { code: 'yo', label: 'Yoruba', nativeName: 'Yorùbá' },
  { code: 'ig', label: 'Igbo', nativeName: 'Asụsụ Igbo' },
  { code: 'ha', label: 'Hausa', nativeName: 'Harshen Hausa' },
  { code: 'fr', label: 'French', nativeName: 'Français' },
];

export const PLATFORM_LABELS: Record<SocialPlatform, { name: string; actionVerb: string; defaultReward: number }> = {
  tiktok: { name: 'TikTok', actionVerb: 'Follow account', defaultReward: 1000 },
  instagram: { name: 'Instagram', actionVerb: 'Follow account', defaultReward: 1000 },
  facebook: { name: 'Facebook', actionVerb: 'Follow page', defaultReward: 1000 },
  x: { name: 'X', actionVerb: 'Follow account', defaultReward: 750 },
  telegram: { name: 'Telegram', actionVerb: 'Join channel', defaultReward: 500 },
  whatsapp: { name: 'WhatsApp', actionVerb: 'Join community', defaultReward: 500 },
};

export const SOCIAL_TASKS_CATALOG: SocialTaskItem[] = [
  {
    id: 'tt_airtimeflip_official',
    platform: 'tiktok',
    title: 'Follow @airtimeflip.ng on TikTok',
    accountHandle: '@airtimeflip.ng',
    description: 'Open our official TikTok creator profile, tap Follow, and submit your TikTok handle for instant review.',
    rewardAmount: 1000,
    actionUrl: 'https://www.tiktok.com',
    estimatedTime: '45 sec',
  },
  {
    id: 'tt_lagos_fintech',
    platform: 'tiktok',
    title: 'Follow @paypulse.africa on TikTok',
    accountHandle: '@paypulse.africa',
    description: 'Follow partner fintech channel PayPulse Africa and watch the latest 15-second payout clip.',
    rewardAmount: 1000,
    actionUrl: 'https://www.tiktok.com',
    estimatedTime: '60 sec',
  },
  {
    id: 'ig_airtimeflip_official',
    platform: 'instagram',
    title: 'Follow @airtimeflip on Instagram',
    accountHandle: '@airtimeflip',
    description: 'Follow AIRTIMEFLIP on Instagram to stay updated on weekly flash multipliers and airtime drops.',
    rewardAmount: 1000,
    actionUrl: 'https://www.instagram.com',
    estimatedTime: '40 sec',
  },
  {
    id: 'ig_naija_commerce',
    platform: 'instagram',
    title: 'Follow @kora.creators on Instagram',
    accountHandle: '@kora.creators',
    description: 'Follow Kora Creators Network on Instagram and submit your Instagram @username below.',
    rewardAmount: 1000,
    actionUrl: 'https://www.instagram.com',
    estimatedTime: '45 sec',
  },
  {
    id: 'fb_airtimeflip_page',
    platform: 'facebook',
    title: 'Follow AirtimeFlip Official Page on Facebook',
    accountHandle: 'AirtimeFlip Official',
    description: 'Like and follow our verified Facebook community page to qualify for the ₦1,000 social reward.',
    rewardAmount: 1000,
    actionUrl: 'https://www.facebook.com',
    estimatedTime: '45 sec',
  },
  {
    id: 'fb_westafrica_merchants',
    platform: 'facebook',
    title: 'Follow West Africa Digital Commerce on Facebook',
    accountHandle: 'West Africa Digital Commerce',
    description: 'Follow partner merchant page on Facebook and enter your profile name for verification.',
    rewardAmount: 1000,
    actionUrl: 'https://www.facebook.com',
    estimatedTime: '50 sec',
  },
  {
    id: 'x_airtimeflip_hq',
    platform: 'x',
    title: 'Follow @airtimeflip on X',
    accountHandle: '@airtimeflip',
    description: 'Follow our official X account for instant payout alerts, rate updates, and community threads.',
    rewardAmount: 750,
    actionUrl: 'https://x.com',
    estimatedTime: '30 sec',
  },
  {
    id: 'x_fintech_daily',
    platform: 'x',
    title: 'Follow @lagosfintech on X',
    accountHandle: '@lagosfintech',
    description: 'Follow Lagos FinTech Digest on X and submit your X handle to verify your follow.',
    rewardAmount: 750,
    actionUrl: 'https://x.com',
    estimatedTime: '30 sec',
  },
  {
    id: 'tg_airtimeflip_channel',
    platform: 'telegram',
    title: 'Join AirtimeFlip Alerts on Telegram',
    accountHandle: 't.me/airtimeflip_alerts',
    description: 'Join the official Telegram broadcast channel for verified task drops and referral contests.',
    rewardAmount: 500,
    actionUrl: 'https://t.me',
    estimatedTime: '25 sec',
  },
  {
    id: 'tg_rewards_hub',
    platform: 'telegram',
    title: 'Join Daily Payouts Hub on Telegram',
    accountHandle: 't.me/dailypayoutshub',
    description: 'Subscribe to Daily Payouts Hub on Telegram and provide your Telegram @username.',
    rewardAmount: 500,
    actionUrl: 'https://t.me',
    estimatedTime: '25 sec',
  },
  {
    id: 'wa_vip_community',
    platform: 'whatsapp',
    title: 'Join AirtimeFlip VIP Community on WhatsApp',
    accountHandle: 'AirtimeFlip VIP',
    description: 'Join the official WhatsApp announcement community to receive weekly bonus task codes.',
    rewardAmount: 500,
    actionUrl: 'https://www.whatsapp.com',
    estimatedTime: '30 sec',
  },
  {
    id: 'wa_merchant_desk',
    platform: 'whatsapp',
    title: 'Join Airtime & Data Desk on WhatsApp',
    accountHandle: 'Airtime & Data Desk',
    description: 'Join our WhatsApp partner community and enter the display name or number suffix you joined with.',
    rewardAmount: 500,
    actionUrl: 'https://www.whatsapp.com',
    estimatedTime: '30 sec',
  },
];

export const REFERENCE_LEADERBOARD = [
  {
    uid: 'ref_top_1',
    displayName: 'Chukwuemeka Okafor',
    country: 'Nigeria',
    referralCode: 'CHUKS882',
    referralCount: 142,
    totalEarnings: 118500,
    avatarUrl: '/src/assets/images/avatar_top_earner_1_1797112565234.jpg',
  },
  {
    uid: 'ref_top_2',
    displayName: 'Amina Bello',
    country: 'Nigeria',
    referralCode: 'AMINA409',
    referralCount: 119,
    totalEarnings: 94000,
    avatarUrl: '/src/assets/images/avatar_top_earner_2_1797112565780.jpg',
  },
  {
    uid: 'ref_top_3',
    displayName: 'Kwame Mensah',
    country: 'Ghana',
    referralCode: 'KWAME215',
    referralCount: 94,
    totalEarnings: 71500,
    avatarUrl: '',
  },
  {
    uid: 'ref_top_4',
    displayName: 'Toluwanimi Adeyemi',
    country: 'Nigeria',
    referralCode: 'TOLU771',
    referralCount: 78,
    totalEarnings: 58250,
    avatarUrl: '',
  },
  {
    uid: 'ref_top_5',
    displayName: 'Wanjiku Kamau',
    country: 'Kenya',
    referralCode: 'WANJI504',
    referralCount: 63,
    totalEarnings: 46500,
    avatarUrl: '',
  },
];

export const UI_COPY: Record<
  LanguageCode,
  {
    greeting: string;
    overviewSubtitle: string;
    totalBalance: string;
    availableBalance: string;
    totalEarnings: string;
    referralEarnings: string;
    totalReferrals: string;
    completedTasks: string;
    pendingTasks: string;
    earnNow: string;
    withdrawFunds: string;
    depositFunds: string;
  }
> = {
  en: {
    greeting: 'Welcome back',
    overviewSubtitle: 'Track verified task payouts, referral growth, and instant wallet liquidity.',
    totalBalance: 'Total Balance',
    availableBalance: 'Available Balance',
    totalEarnings: 'Total Earnings',
    referralEarnings: 'Referral Earnings',
    totalReferrals: 'Total Referrals',
    completedTasks: 'Completed Tasks',
    pendingTasks: 'Pending Tasks',
    earnNow: 'Browse Tasks',
    withdrawFunds: 'Withdraw',
    depositFunds: 'Deposit',
  },
  pid: {
    greeting: 'How far',
    overviewSubtitle: 'Check your task alerts, referral cash, and sharp wallet balance here.',
    totalBalance: 'Total Balance',
    availableBalance: 'Money Wey Dey Ground',
    totalEarnings: 'All Money Wey You Don Make',
    referralEarnings: 'Referral Alert',
    totalReferrals: 'People Wey You Bring',
    completedTasks: 'Tasks Wey Don Settle',
    pendingTasks: 'Tasks Wey Dey Wait',
    earnNow: 'Do Tasks Now',
    withdrawFunds: 'Cash Out',
    depositFunds: 'Add Money',
  },
  yo: {
    greeting: 'Kú àbọ̀',
    overviewSubtitle: 'Ṣàyẹ̀wò èrè iṣẹ́ rẹ, àwọn tí o pè wọlé, àti owó tó wà nínú àpò rẹ.',
    totalBalance: 'Àpapọ̀ Owó',
    availableBalance: 'Owó Tó Wà Nílẹ̀',
    totalEarnings: 'Àpapọ̀ Èrè',
    referralEarnings: 'Èrè Ìfipè',
    totalReferrals: 'Àwọn Tí O Pè',
    completedTasks: 'Iṣẹ́ Tó Parí',
    pendingTasks: 'Iṣẹ́ Tó Ń Retí',
    earnNow: 'Ṣe Iṣẹ́',
    withdrawFunds: 'Gba Owó',
    depositFunds: 'Fi Owó Kun',
  },
  ig: {
    greeting: 'Nnọọ',
    overviewSubtitle: 'Lelee ụgwọ ọrụ gị, ego si n’aka ndị ị kpọbatara, na ego dị na akpa gị.',
    totalBalance: 'Mkpokọta Ego',
    availableBalance: 'Ego Dị Njikere',
    totalEarnings: 'Mkpokọta Uru',
    referralEarnings: 'Uru Nkpọbata',
    totalReferrals: 'Ndị Ị Kpọbatara',
    completedTasks: 'Ọrụ Emechara',
    pendingTasks: 'Ọrụ Na-eche',
    earnNow: 'Mee Ọrụ',
    withdrawFunds: 'Wepụ Ego',
    depositFunds: 'Tinye Ego',
  },
  ha: {
    greeting: 'Barka da zuwa',
    overviewSubtitle: 'Duba kuɗin ayyukanka, ribar gayyata, da ma’aunin walat ɗinka.',
    totalBalance: 'Jimillar Kuɗi',
    availableBalance: 'Kuɗin Da Ke Akwai',
    totalEarnings: 'Jimillar Riba',
    referralEarnings: 'Ribar Gayyata',
    totalReferrals: 'Mutane Da Aka Gayyata',
    completedTasks: 'Ayyukan Da Aka Kammala',
    pendingTasks: 'Ayyuka Masu Jira',
    earnNow: 'Yi Ayyuka',
    withdrawFunds: 'Cire Kuɗi',
    depositFunds: 'Saka Kuɗi',
  },
  fr: {
    greeting: 'Bon retour',
    overviewSubtitle: 'Suivez vos gains de tâches vérifiées, vos parrainages et votre solde disponible.',
    totalBalance: 'Solde Total',
    availableBalance: 'Solde Disponible',
    totalEarnings: 'Gains Totaux',
    referralEarnings: 'Gains de Parrainage',
    totalReferrals: 'Total Parrainages',
    completedTasks: 'Tâches Terminées',
    pendingTasks: 'Tâches En Attente',
    earnNow: 'Voir les Tâches',
    withdrawFunds: 'Retirer',
    depositFunds: 'Déposer',
  },
};

export function formatNaira(amount: number): string {
  return `₦${amount.toLocaleString('en-NG', { maximumFractionDigits: 0 })}`;
}
