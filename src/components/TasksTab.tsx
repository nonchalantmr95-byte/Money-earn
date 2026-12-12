import { useMemo, useState } from 'react';
import { CheckCircle2, Clock, ExternalLink, Search, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatNaira, PLATFORM_LABELS, SOCIAL_TASKS_CATALOG } from '../data/catalog';
import { submitSocialTask, verifyAndClaimTask } from '../services/airtimeflipService';
import { SocialPlatform, SocialTaskItem } from '../types';
import { PlatformIcon } from './PlatformIcon';

const PLATFORM_FILTERS: { id: 'all' | SocialPlatform; label: string }[] = [
  { id: 'all', label: 'All Networks' },
  { id: 'tiktok', label: 'TikTok (₦1,000)' },
  { id: 'instagram', label: 'Instagram (₦1,000)' },
  { id: 'facebook', label: 'Facebook (₦1,000)' },
  { id: 'x', label: 'X (₦750)' },
  { id: 'telegram', label: 'Telegram (₦500)' },
  { id: 'whatsapp', label: 'WhatsApp (₦500)' },
];

export function TasksTab() {
  const { userProfile, taskSubmissions, showToast } = useApp();
  const [platformFilter, setPlatformFilter] = useState<'all' | SocialPlatform>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [handles, setHandles] = useState<Record<string, string>>({});
  const [busyTaskId, setBusyTaskId] = useState<string | null>(null);

  const submissionByTaskId = useMemo(() => {
    const map = new Map(taskSubmissions.map((s) => [s.taskId, s]));
    return map;
  }, [taskSubmissions]);

  const filteredTasks = useMemo(() => {
    return SOCIAL_TASKS_CATALOG.filter((task) => {
      if (platformFilter !== 'all' && task.platform !== platformFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          task.title.toLowerCase().includes(q) ||
          task.description.toLowerCase().includes(q) ||
          task.accountHandle.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [platformFilter, searchQuery]);

  if (!userProfile) return null;

  const handleSubmit = async (task: SocialTaskItem) => {
    const handleVal = handles[task.id] || '';
    if (handleVal.trim().length < 2) {
      showToast('Enter your social handle or username before submitting.', 'error');
      return;
    }
    setBusyTaskId(task.id);
    try {
      await submitSocialTask({
        uid: userProfile.uid,
        task,
        handleSubmitted: handleVal,
      });
      showToast(`Task submitted. Click Verify & Claim to settle ${formatNaira(task.rewardAmount)}.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to submit task.', 'error');
    } finally {
      setBusyTaskId(null);
    }
  };

  const handleVerify = async (taskId: string) => {
    const sub = submissionByTaskId.get(taskId);
    if (!sub || sub.status !== 'pending') return;
    setBusyTaskId(taskId);
    try {
      await verifyAndClaimTask({
        uid: userProfile.uid,
        submission: sub,
        currentPendingCount: userProfile.pendingTasksCount,
      });
      showToast(`${formatNaira(sub.rewardAmount)} settled into your available balance.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Verification failed.', 'error');
    } finally {
      setBusyTaskId(null);
    }
  };

  const potentialRemaining = SOCIAL_TASKS_CATALOG.reduce((sum, task) => {
    return submissionByTaskId.has(task.id) ? sum : sum + task.rewardAmount;
  }, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Social Media Earning Tasks
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Follow verified accounts or join communities across TikTok, Instagram, Facebook, X, Telegram, and WhatsApp.
          </p>
        </div>
        <div className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-right shrink-0">
          <div className="text-xs text-slate-500 dark:text-slate-400">Unclaimed Task Value</div>
          <div className="font-mono tabular-nums text-lg font-bold text-emerald-700 dark:text-emerald-400">
            {formatNaira(potentialRemaining)}
          </div>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {PLATFORM_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setPlatformFilter(f.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                platformFilter === f.id
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-64 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search campaigns..."
            className="w-full pl-9 pr-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>
      </div>

      {/* Task Cards Grid */}
      {filteredTasks.length === 0 ? (
        <div className="p-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No tasks match your current filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredTasks.map((task) => {
            const submission = submissionByTaskId.get(task.id);
            const platformMeta = PLATFORM_LABELS[task.platform];
            const isBusy = busyTaskId === task.id;

            return (
              <div
                key={task.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-800 dark:text-slate-200 shrink-0">
                        <PlatformIcon platform={task.platform} className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {platformMeta.name} · {task.estimatedTime}
                        </div>
                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mt-0.5">
                          {task.title}
                        </h3>
                      </div>
                    </div>
                    <div className="font-mono tabular-nums text-lg font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
                      {formatNaira(task.rewardAmount)}
                    </div>
                  </div>

                  <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {task.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  {!submission ? (
                    <>
                      <div className="flex items-center justify-between gap-3">
                        <a
                          href={task.actionUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
                        >
                          <span>Open {platformMeta.name} ({task.accountHandle})</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2.5">
                        <input
                          type="text"
                          value={handles[task.id] || ''}
                          onChange={(e) =>
                            setHandles((prev) => ({ ...prev, [task.id]: e.target.value }))
                          }
                          placeholder={`Your ${platformMeta.name} handle or name`}
                          className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleSubmit(task)}
                          className="px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {isBusy ? 'Submitting...' : 'Submit Proof'}
                        </button>
                      </div>
                    </>
                  ) : submission.status === 'pending' ? (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400 font-medium">
                        <Clock className="w-4 h-4 shrink-0" />
                        <span>Pending verification ({submission.handleSubmitted})</span>
                      </div>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleVerify(task.id)}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>{isBusy ? 'Verifying...' : 'Verify & Claim Reward'}</span>
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <span className="inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Completed & Settled ({submission.handleSubmitted})</span>
                      </span>
                      <span className="font-mono tabular-nums">+{formatNaira(submission.rewardAmount)}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
