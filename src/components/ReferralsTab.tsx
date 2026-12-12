import { useState } from 'react';
import { Check, Copy, RefreshCw, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatNaira } from '../data/catalog';

export function ReferralsTab() {
  const { userProfile, referrals, leaderboard, refreshLeaderboard, showToast } = useApp();
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  if (!userProfile) return null;

  const referralUrl = `${window.location.origin}/?ref=${userProfile.referralCode}`;

  const copyText = async (text: string, which: 'url' | 'code') => {
    try {
      await navigator.clipboard.writeText(text);
      if (which === 'url') {
        setCopiedUrl(true);
        window.setTimeout(() => setCopiedUrl(false), 2000);
      } else {
        setCopiedCode(true);
        window.setTimeout(() => setCopiedCode(false), 2000);
      }
      showToast(which === 'url' ? 'Referral link copied.' : 'Referral code copied.');
    } catch {
      showToast('Copy failed. Please select and copy manually.', 'error');
    }
  };

  const handleRefreshLeaderboard = async () => {
    setRefreshing(true);
    try {
      await refreshLeaderboard();
      showToast('Leaderboard synced.');
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
          Referral Program & Leaderboard
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Earn ₦500 automatically for every verified friend who joins AIRTIMEFLIP through your personal invite link.
        </p>
      </div>

      {/* Referral Link & Stats Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            Automatic Reward Tracking · ₦500 Per Verified Referral
          </div>
          <h2 className="mt-1.5 font-display text-xl font-bold text-slate-900 dark:text-white">
            Your Personal Invite Link
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
            Share this URL across WhatsApp, Telegram, or X. When a new member signs up using your link or code, ₦500 is automatically credited to your available balance.
          </p>

          <div className="mt-5 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              readOnly
              value={referralUrl}
              aria-label="Your unique referral link"
              className="flex-1 px-3.5 py-2.5 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200"
            />
            <button
              type="button"
              onClick={() => copyText(referralUrl, 'url')}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedUrl ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedUrl ? 'Copied Link' : 'Copy Link'}</span>
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
            <span className="text-slate-500 dark:text-slate-400">Referral Code:</span>
            <span className="font-mono font-bold text-slate-900 dark:text-white tracking-wide">
              {userProfile.referralCode}
            </span>
            <button
              type="button"
              onClick={() => copyText(userProfile.referralCode, 'code')}
              className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              {copiedCode ? 'Copied' : 'Copy code'}
            </button>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Your Referral Summary
              </span>
              <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="mt-4 font-mono tabular-nums text-3xl font-bold text-slate-900 dark:text-white">
              {formatNaira(userProfile.referralEarnings)}
            </div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Earned from referrals
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-sm">
            <span className="text-slate-600 dark:text-slate-400">Verified Referrals</span>
            <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">
              {userProfile.totalReferrals}
            </span>
          </div>
        </div>
      </div>

      {/* Referral History & Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Referral History */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white pb-4 border-b border-slate-200 dark:border-slate-800">
            Referral History
          </h2>

          {referrals.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No referrals yet. Share your link to earn ₦500 per verified signup.
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {referrals.map((ref) => (
                <div key={ref.id} className="py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {ref.referredName}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      {new Date(ref.createdAtMs).toLocaleDateString()} · {ref.credited ? 'Credited' : 'Syncing'}
                    </div>
                  </div>
                  <div className="font-mono tabular-nums text-sm font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                    +{formatNaira(ref.rewardAmount)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Referral Leaderboard */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Referral Leaderboard
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Top community inviters ranked by verified referrals
              </p>
            </div>
            <button
              type="button"
              onClick={handleRefreshLeaderboard}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Sync</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 pr-3">Rank</th>
                  <th className="py-3 px-3">Member</th>
                  <th className="py-3 px-3">Country</th>
                  <th className="py-3 px-3 text-right">Referrals</th>
                  <th className="py-3 pl-3 text-right">Total Earnings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {leaderboard.slice(0, 10).map((entry, idx) => {
                  const isCurrentUser = entry.uid === userProfile.uid;
                  return (
                    <tr
                      key={entry.uid}
                      className={
                        isCurrentUser
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/30 font-semibold'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }
                    >
                      <td className="py-3 pr-3 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        #{idx + 1}
                      </td>
                      <td className="py-3 px-3 text-slate-900 dark:text-white">
                        {entry.displayName} {isCurrentUser ? '(You)' : ''}
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-400">
                        {entry.country}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                        {entry.referralCount}
                      </td>
                      <td className="py-3 pl-3 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                        {formatNaira(entry.totalEarnings)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
