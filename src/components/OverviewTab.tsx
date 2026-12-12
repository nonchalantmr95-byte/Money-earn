import { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Bell, Check, CheckCircle2, Clock, Copy, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatNaira, PLATFORM_LABELS, UI_COPY } from '../data/catalog';
import { markAllNotificationsRead, markNotificationRead, verifyAndClaimTask } from '../services/airtimeflipService';
import { PlatformIcon } from './PlatformIcon';

export function OverviewTab() {
  const {
    userProfile,
    taskSubmissions,
    transactions,
    notifications,
    setActiveView,
    showToast,
  } = useApp();

  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!userProfile) return null;

  const copy = UI_COPY[userProfile.language] || UI_COPY.en;
  const pendingTasks = taskSubmissions.filter((t) => t.status === 'pending');
  const completedTasks = taskSubmissions.filter((t) => t.status === 'completed');
  const depositHistory = transactions.filter((t) => t.type === 'deposit');
  const withdrawalHistory = transactions.filter((t) => t.type === 'withdrawal');
  const unreadCount = notifications.filter((n) => !n.read).length;

  const referralUrl = `${window.location.origin}/?ref=${userProfile.referralCode}`;

  const handleCopyReferral = async () => {
    try {
      await navigator.clipboard.writeText(referralUrl);
      setCopiedLink(true);
      showToast('Referral link copied to clipboard.');
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      showToast('Copy failed. Select and copy your referral code manually.', 'error');
    }
  };

  const handleVerifyTask = async (submissionId: string) => {
    const sub = pendingTasks.find((t) => t.id === submissionId);
    if (!sub) return;
    setVerifyingId(submissionId);
    try {
      await verifyAndClaimTask({
        uid: userProfile.uid,
        submission: sub,
        currentPendingCount: userProfile.pendingTasksCount,
      });
      showToast(`${formatNaira(sub.rewardAmount)} credited to your available balance.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Verification failed.', 'error');
    } finally {
      setVerifyingId(null);
    }
  };

  const handleMarkRead = async (id: string) => {
    try {
      await markNotificationRead(id);
    } catch {
      // handled in service
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead(notifications);
      showToast('All notifications marked as read.');
    } catch {
      // handled in service
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Greeting + Primary Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            {copy.greeting}, {userProfile.name.split(' ')[0]}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {copy.overviewSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setActiveView('tasks')}
            className="px-4 py-2 text-sm font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copy.earnNow}
          </button>
          <button
            type="button"
            onClick={() => setActiveView('wallet')}
            className="px-4 py-2 text-sm font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copy.depositFunds} / {copy.withdrawFunds}
          </button>
          <button
            type="button"
            onClick={handleCopyReferral}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            <span>{copiedLink ? 'Copied Link' : 'Copy Referral Link'}</span>
          </button>
        </div>
      </div>

      {/* Primary KPI Grid (7 Requested Metrics) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {copy.totalBalance}
          </div>
          <div className="mt-2 font-mono tabular-nums text-2xl font-bold text-slate-900 dark:text-white">
            {formatNaira(userProfile.totalBalance)}
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Available + pending task rewards
          </div>
        </div>

        <div className="p-5 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20">
          <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            {copy.availableBalance}
          </div>
          <div className="mt-2 font-mono tabular-nums text-2xl font-bold text-emerald-700 dark:text-emerald-300">
            {formatNaira(userProfile.availableBalance)}
          </div>
          <div className="mt-2 text-xs text-emerald-700/80 dark:text-emerald-400/80">
            Ready for bank or airtime withdrawal
          </div>
        </div>

        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {copy.totalEarnings}
          </div>
          <div className="mt-2 font-mono tabular-nums text-2xl font-bold text-slate-900 dark:text-white">
            {formatNaira(userProfile.totalEarnings)}
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Lifetime settled tasks & referrals
          </div>
        </div>

        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {copy.referralEarnings}
          </div>
          <div className="mt-2 font-mono tabular-nums text-2xl font-bold text-slate-900 dark:text-white">
            {formatNaira(userProfile.referralEarnings)}
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {copy.totalReferrals}: {userProfile.totalReferrals}
          </div>
        </div>
      </div>

      {/* Secondary Operational Strip: Referrals, Completed Tasks, Pending Tasks */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {copy.totalReferrals}
            </div>
            <div className="mt-1 font-mono tabular-nums text-xl font-bold text-slate-900 dark:text-white">
              {userProfile.totalReferrals}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveView('referrals')}
            className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
          >
            View network
          </button>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {copy.completedTasks}
            </div>
            <div className="mt-1 font-mono tabular-nums text-xl font-bold text-emerald-700 dark:text-emerald-400">
              {userProfile.completedTasksCount}
            </div>
          </div>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Settled
          </span>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {copy.pendingTasks}
            </div>
            <div className="mt-1 font-mono tabular-nums text-xl font-bold text-amber-600 dark:text-amber-400">
              {userProfile.pendingTasksCount}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveView('tasks')}
            className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
          >
            {pendingTasks.length > 0 ? 'Verify now' : 'Start task'}
          </button>
        </div>
      </div>

      {/* Tasks Tracking + Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pending & Completed Tasks */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Task Verification Queue
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Pending and recently completed social media tasks
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveView('tasks')}
              className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer whitespace-nowrap"
            >
              All tasks
            </button>
          </div>

          {taskSubmissions.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                You have not submitted any social media tasks yet.
              </p>
              <button
                type="button"
                onClick={() => setActiveView('tasks')}
                className="mt-4 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors cursor-pointer"
              >
                Explore ₦500–₦1,000 Tasks
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {pendingTasks.map((task) => (
                <div key={task.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="mt-0.5 text-amber-600 dark:text-amber-400 shrink-0">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {task.title}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {PLATFORM_LABELS[task.platform].name} · Handle: {task.handleSubmitted} · Pending review
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono tabular-nums text-sm font-semibold text-amber-600 dark:text-amber-400">
                      {formatNaira(task.rewardAmount)}
                    </span>
                    <button
                      type="button"
                      disabled={verifyingId === task.id}
                      onClick={() => handleVerifyTask(task.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{verifyingId === task.id ? 'Verifying...' : 'Verify & Claim'}</span>
                    </button>
                  </div>
                </div>
              ))}

              {completedTasks.slice(0, 5).map((task) => (
                <div key={task.id} className="py-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="text-emerald-600 dark:text-emerald-400 shrink-0">
                      <PlatformIcon platform={task.platform} className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {task.title}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Completed · {task.handleSubmitted}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="font-mono tabular-nums text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                      +{formatNaira(task.rewardAmount)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Notifications Panel */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-slate-600 dark:text-slate-400" />
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Notifications
              </h2>
              {unreadCount > 0 && (
                <span className="font-mono tabular-nums text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  ({unreadCount} unread)
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer whitespace-nowrap"
              >
                Mark all read
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No notifications yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800 max-h-[340px] overflow-y-auto">
              {notifications.slice(0, 10).map((notif) => (
                <div key={notif.id} className="py-3.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className={`text-sm font-semibold ${notif.read ? 'text-slate-600 dark:text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                      {notif.title}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {notif.message}
                    </p>
                    <div className="mt-1 text-[11px] text-slate-400 dark:text-slate-500 font-mono tabular-nums">
                      {new Date(notif.createdAtMs).toLocaleDateString()} · {notif.read ? 'Read' : 'Unread'}
                    </div>
                  </div>
                  {!notif.read && (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(notif.id)}
                      className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline shrink-0 cursor-pointer"
                    >
                      Dismiss
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Deposit History & Withdrawal History Side-by-Side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <ArrowDownLeft className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Deposit History
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveView('wallet')}
              className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              Add deposit
            </button>
          </div>

          {depositHistory.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No deposits recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-3">Method</th>
                    <th className="py-2.5 px-3">Ref</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 pl-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                  {depositHistory.slice(0, 5).map((tx) => (
                    <tr key={tx.id}>
                      <td className="py-3 pr-3 text-slate-900 dark:text-slate-100 font-medium">{tx.method}</td>
                      <td className="py-3 px-3 font-mono text-xs text-slate-500 dark:text-slate-400">{tx.reference}</td>
                      <td className="py-3 px-3 text-xs text-emerald-700 dark:text-emerald-400 capitalize">{tx.status}</td>
                      <td className="py-3 pl-3 text-right font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">
                        +{formatNaira(tx.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <ArrowUpRight className="w-4 h-4 text-slate-600 dark:text-slate-400" />
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Withdrawal History
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveView('wallet')}
              className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              Withdraw funds
            </button>
          </div>

          {withdrawalHistory.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No withdrawals recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-3">Destination</th>
                    <th className="py-2.5 px-3">Ref</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 pl-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                  {withdrawalHistory.slice(0, 5).map((tx) => (
                    <tr key={tx.id}>
                      <td className="py-3 pr-3 text-slate-900 dark:text-slate-100 font-medium truncate max-w-[160px]">
                        {tx.method}
                      </td>
                      <td className="py-3 px-3 font-mono text-xs text-slate-500 dark:text-slate-400">{tx.reference}</td>
                      <td className="py-3 px-3 text-xs text-slate-600 dark:text-slate-300 capitalize">{tx.status}</td>
                      <td className="py-3 pl-3 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                        -{formatNaira(tx.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
