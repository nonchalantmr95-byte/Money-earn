import { ArrowRight, CheckCircle2, Moon, ShieldCheck, Sun, Users, Wallet } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatNaira, PLATFORM_LABELS, SOCIAL_TASKS_CATALOG } from '../data/catalog';
import { PlatformIcon } from './PlatformIcon';

export function HomePage() {
  const {
    theme,
    toggleTheme,
    firebaseUser,
    openAuth,
    setActiveView,
    leaderboard,
  } = useApp();

  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [socialImgFailed, setSocialImgFailed] = useState(false);
  const [referralImgFailed, setReferralImgFailed] = useState(false);

  const handlePrimaryCta = () => {
    if (firebaseUser) {
      setActiveView('dashboard');
    } else {
      openAuth('signup');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#090D16] dark:text-slate-100">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-[#090D16]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark only */}
          <a
            href="#top"
            className="font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            AIRTIMEFLIP
          </a>

          {/* Zone 2: 4 concise single-line navigation links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#rates" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Earning Rates
            </a>
            <a href="#tasks" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Social Tasks
            </a>
            <a href="#referrals" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Referrals
            </a>
            <a href="#leaderboard" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Leaderboard
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handlePrimaryCta}
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
            >
              {firebaseUser ? 'Open Dashboard' : 'Get Started'}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero Split Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 flex flex-col justify-between py-2"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Verified Social Rewards · ₦500 Per Referral · Instant Airtime & Bank Payouts
                  </p>
                  <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label="Toggle light and dark theme"
                    className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                    <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
                  </button>
                </div>

                <h1
                  className="font-display font-bold tracking-tight text-slate-900 dark:text-white leading-[1.08] text-balance max-w-xl"
                  style={{ fontSize: 'clamp(2.25rem, 4vw, 3.65rem)' }}
                >
                  Turn daily social actions into instant Naira payouts.
                </h1>

                <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                  AIRTIMEFLIP connects creators and growing brands with real community members. Follow verified TikTok, Instagram, Facebook, X, Telegram, and WhatsApp channels, invite friends, and withdraw directly to your bank or mobile line.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={handlePrimaryCta}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{firebaseUser ? 'Go to Wallet Dashboard' : 'Create Free Account'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  {!firebaseUser && (
                    <button
                      type="button"
                      onClick={() => openAuth('login')}
                      className="inline-flex items-center px-5 py-3 text-sm font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Sign In
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-4">
                <div>
                  <div className="font-mono tabular-nums text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
                    ₦1,000
                  </div>
                  <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Top social follow rate
                  </div>
                </div>
                <div>
                  <div className="font-mono tabular-nums text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
                    ₦500
                  </div>
                  <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Per verified referral
                  </div>
                </div>
                <div>
                  <div className="font-mono tabular-nums text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
                    6 Networks
                  </div>
                  <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Multi-platform tasks
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right Hero Editorial Visual */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 min-h-[320px] lg:min-h-[440px]"
            >
              {!heroImgFailed ? (
                <img
                  src="/src/assets/images/hero_fintech_wallet_1797112565533.jpg"
                  alt="Matte dark smartphone representing the AIRTIMEFLIP fintech earning wallet"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full lg:h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 p-8">
                  <Wallet className="w-16 h-16 text-emerald-400" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-6 sm:p-8 text-white">
                <p className="text-xs font-medium text-emerald-300">
                  Instant Payout Settlement · 24/7 Automated Tracking
                </p>
                <p className="mt-1.5 font-display text-lg sm:text-xl font-semibold leading-snug">
                  Withdraw earnings to Nigerian bank accounts or flip directly into MTN, Airtel, Glo, and 9mobile airtime.
                </p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Full-Width 4-Column KPI / Earning Rate Strip */}
        <section id="rates" className="border-y border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1320]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  TikTok, Instagram & Facebook
                </div>
                <div className="mt-2 font-mono tabular-nums text-2xl font-bold text-slate-900 dark:text-white">
                  ₦1,000 <span className="text-sm font-normal text-slate-500 dark:text-slate-400">/ task</span>
                </div>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  Follow verified creator accounts and business pages.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  X (Twitter) Accounts
                </div>
                <div className="mt-2 font-mono tabular-nums text-2xl font-bold text-slate-900 dark:text-white">
                  ₦750 <span className="text-sm font-normal text-slate-500 dark:text-slate-400">/ task</span>
                </div>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  Follow fintech voices and community announcement handles.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Telegram & WhatsApp
                </div>
                <div className="mt-2 font-mono tabular-nums text-2xl font-bold text-slate-900 dark:text-white">
                  ₦500 <span className="text-sm font-normal text-slate-500 dark:text-slate-400">/ join</span>
                </div>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  Join active channels and verified broadcast communities.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20">
                <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  Referral Program
                </div>
                <div className="mt-2 font-mono tabular-nums text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                  ₦500 <span className="text-sm font-normal text-emerald-600 dark:text-emerald-400">/ invite</span>
                </div>
                <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
                  Automatic credit for every verified member who joins with your link.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 01 & 02: Asymmetric Bento Grid */}
        <section id="tasks" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
              01. Two dependable streams built for daily earning
            </h2>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
              Complete social media campaigns in under a minute or build recurring referral income with automated tracking.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Marquee 2-column Task Preview */}
            <div className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col">
              <div className="grid grid-cols-1 md:grid-cols-12 items-stretch flex-1">
                <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
                  <div>
                    <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      01 · Social Media Tasks
                    </div>
                    <h3 className="mt-2 font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                      Follow verified accounts across six platforms
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      Every campaign states the exact Naira reward upfront. Open the social link, complete the follow or channel join, and submit your handle for instant ledger tracking.
                    </p>

                    <div className="mt-6 divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
                      {SOCIAL_TASKS_CATALOG.slice(0, 6).map((task) => (
                        <div key={task.id} className="py-3 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="text-slate-700 dark:text-slate-300 shrink-0">
                              <PlatformIcon platform={task.platform} className="w-4 h-4" />
                            </span>
                            <div className="min-w-0">
                              <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                                {task.title}
                              </div>
                              <div className="text-xs text-slate-500 dark:text-slate-400">
                                {PLATFORM_LABELS[task.platform].name} · {task.estimatedTime}
                              </div>
                            </div>
                          </div>
                          <div className="font-mono tabular-nums text-sm font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                            {formatNaira(task.rewardAmount)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6">
                    <button
                      type="button"
                      onClick={() => (firebaseUser ? setActiveView('tasks') : openAuth('signup'))}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 cursor-pointer"
                    >
                      <span>{firebaseUser ? 'Open Task Marketplace' : 'Start Completing Tasks'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="md:col-span-5 relative min-h-[240px] bg-slate-100 dark:bg-slate-800">
                  {!socialImgFailed ? (
                    <img
                      src="/src/assets/images/feature_social_tasks_1797112566212.jpg"
                      alt="Digital creator workstation with smartphone for completing AIRTIMEFLIP social media tasks"
                      referrerPolicy="no-referrer"
                      onError={() => setSocialImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center p-6">
                      <CheckCircle2 className="w-12 h-12 text-emerald-600" />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 1-Column Referral Engine */}
            <div id="referrals" className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col">
              <div className="h-48 bg-slate-100 dark:bg-slate-800 relative">
                {!referralImgFailed ? (
                  <img
                    src="/src/assets/images/feature_referral_network_1797112565153.jpg"
                    alt="Two smartphones showing instant peer referral wallet balances"
                    referrerPolicy="no-referrer"
                    onError={() => setReferralImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Users className="w-12 h-12 text-emerald-600" />
                  </div>
                )}
              </div>
              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    02 · Automated Referral Program
                  </div>
                  <h3 className="mt-2 font-display text-xl font-bold text-slate-900 dark:text-white">
                    Earn ₦500 per verified friend
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Every member receives a permanent personal invite link. As soon as your friend registers with your link, ₦500 is automatically tracked and credited to your available wallet.
                  </p>
                  <ul className="mt-5 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                    <li className="flex items-center gap-2.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Unique referral URL and shareable code</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Real-time referral history & payout status</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Live community referral leaderboard</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => (firebaseUser ? setActiveView('referrals') : openAuth('signup'))}
                    className="w-full py-2.5 px-4 text-sm font-semibold rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    {firebaseUser ? 'Copy My Referral Link' : 'Claim Your Referral Link'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 03: Referral Leaderboard & Attributable Proof */}
        <section id="leaderboard" className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1320]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-7">
                <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  03 · Referral Leaderboard
                </div>
                <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
                  Top community earners this cycle
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  Verified member rankings updated automatically as referrals clear.
                </p>

                <div className="mt-6 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-50/40 dark:bg-slate-900/40">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                          <th className="py-3 px-4">Rank</th>
                          <th className="py-3 px-4">Member</th>
                          <th className="py-3 px-4">Country</th>
                          <th className="py-3 px-4 text-right">Referrals</th>
                          <th className="py-3 px-4 text-right">Total Earned</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                        {leaderboard.slice(0, 5).map((entry, idx) => (
                          <tr key={entry.uid} className="hover:bg-slate-100/70 dark:hover:bg-slate-800/40 transition-colors">
                            <td className="py-3.5 px-4 font-mono tabular-nums font-semibold text-slate-700 dark:text-slate-300">
                              #{idx + 1}
                            </td>
                            <td className="py-3.5 px-4 font-medium text-slate-900 dark:text-slate-100">
                              {entry.displayName}
                            </td>
                            <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400">
                              {entry.country}
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                              {entry.referralCount}
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">
                              {formatNaira(entry.totalEarnings)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Adjacent Proof Testimonials */}
              <div className="lg:col-span-5 space-y-6">
                <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60">
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    “I started by completing TikTok and Instagram brand follows during lunch breaks. Sharing my AIRTIMEFLIP link with my university group added ₦28,500 in referral payouts over three weeks.”
                  </p>
                  <div className="mt-5 flex items-center gap-3.5">
                    <img
                      src="/src/assets/images/avatar_top_earner_1_1797112565234.jpg"
                      alt="Chukwuemeka Okafor"
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                    />
                    <div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">
                        Chukwuemeka Okafor
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Community Ambassador · Lagos, Nigeria
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60">
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    “Task verification is transparent and my available balance updates cleanly as soon as each follow is confirmed. Switching between bank withdrawal and instant airtime takes seconds.”
                  </p>
                  <div className="mt-5 flex items-center gap-3.5">
                    <img
                      src="/src/assets/images/avatar_top_earner_2_1797112565780.jpg"
                      alt="Amina Bello"
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                    />
                    <div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">
                        Amina Bello
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Digital Strategist · Abuja, Nigeria
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090D16]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-400">
            <span className="font-display font-bold text-slate-900 dark:text-white">AIRTIMEFLIP</span>
            <span aria-hidden="true">·</span>
            <span>© {new Date().getFullYear()} AIRTIMEFLIP Financial Rewards</span>
          </div>
          <div className="flex items-center gap-5 text-sm text-slate-600 dark:text-slate-400">
            <button
              type="button"
              onClick={toggleTheme}
              className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              {theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            </button>
            <button
              type="button"
              onClick={() => openAuth(firebaseUser ? 'login' : 'signup')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              {firebaseUser ? 'Account' : 'Register'}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
