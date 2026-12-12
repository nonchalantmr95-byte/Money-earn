import React, { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Smartphone, Landmark } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatNaira } from '../data/catalog';
import { processDeposit, processWithdrawal } from '../services/airtimeflipService';

type HistoryFilter = 'all' | 'deposit' | 'withdrawal' | 'task_reward' | 'referral_reward';

export function WalletTab() {
  const { userProfile, transactions, showToast } = useApp();

  const [mode, setMode] = useState<'withdraw' | 'deposit'>('withdraw');
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>('all');

  // Deposit state
  const [depositAmount, setDepositAmount] = useState('2500');
  const [depositMethod, setDepositMethod] = useState('Bank Transfer');
  const [depositSource, setDepositSource] = useState('');

  // Withdraw state
  const [withdrawAmount, setWithdrawAmount] = useState('1000');
  const [withdrawChannel, setWithdrawChannel] = useState<'bank' | 'airtime'>('bank');
  const [bankName, setBankName] = useState('GTBank');
  const [accountNumber, setAccountNumber] = useState('');
  const [network, setNetwork] = useState('MTN');
  const [phoneNumber, setPhoneNumber] = useState('');

  const [busy, setBusy] = useState(false);

  const filteredTransactions = useMemo(() => {
    if (historyFilter === 'all') return transactions;
    return transactions.filter((tx) => tx.type === historyFilter);
  }, [transactions, historyFilter]);

  if (!userProfile) return null;

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(depositAmount);
    if (!Number.isFinite(num) || num < 100) {
      showToast('Enter a valid deposit amount of at least ₦100.', 'error');
      return;
    }
    setBusy(true);
    try {
      await processDeposit({
        uid: userProfile.uid,
        amount: num,
        method: depositMethod,
        destination: depositSource.trim() || 'Primary Wallet',
      });
      setDepositSource('');
      showToast(`${formatNaira(num)} deposited into your wallet.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Deposit failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(withdrawAmount);
    if (!Number.isFinite(num) || num < 500) {
      showToast('Minimum withdrawal amount is ₦500.', 'error');
      return;
    }
    if (num > userProfile.availableBalance) {
      showToast('Withdrawal exceeds your available balance.', 'error');
      return;
    }

    const method =
      withdrawChannel === 'bank' ? `Bank (${bankName})` : `Airtime (${network})`;
    const destination =
      withdrawChannel === 'bank'
        ? accountNumber.trim()
        : phoneNumber.trim();

    if (destination.length < 6) {
      showToast(
        withdrawChannel === 'bank'
          ? 'Enter a valid bank account number.'
          : 'Enter a valid phone number.',
        'error'
      );
      return;
    }

    setBusy(true);
    try {
      await processWithdrawal({
        uid: userProfile.uid,
        amount: num,
        availableBalance: userProfile.availableBalance,
        method,
        destination,
      });
      setAccountNumber('');
      setPhoneNumber('');
      showToast(`${formatNaira(num)} withdrawal sent via ${method}.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Withdrawal failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
          Wallet, Deposits & Withdrawals
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Fund your wallet, withdraw earnings to your bank account, or flip rewards directly into mobile airtime.
        </p>
      </div>

      {/* Balance Header + Action Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          <div className="p-6 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20">
            <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              Available for Withdrawal
            </div>
            <div className="mt-2 font-mono tabular-nums text-3xl font-bold text-emerald-700 dark:text-emerald-300">
              {formatNaira(userProfile.availableBalance)}
            </div>
            <div className="mt-4 pt-4 border-t border-emerald-200/70 dark:border-emerald-900/60 flex items-center justify-between text-sm">
              <span className="text-slate-600 dark:text-slate-400">Total Balance</span>
              <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                {formatNaira(userProfile.totalBalance)}
              </span>
            </div>
          </div>

          <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3 text-sm">
            <div className="font-display font-bold text-slate-900 dark:text-white">
              Settlement Standards
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Minimum withdrawal</span>
              <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">₦500</span>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Minimum deposit</span>
              <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">₦100</span>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Airtime carriers</span>
              <span className="text-slate-900 dark:text-slate-100">MTN, Airtel, Glo, 9mobile</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 mb-6">
            <button
              type="button"
              onClick={() => setMode('withdraw')}
              className={`py-2 px-4 text-xs font-semibold rounded-md transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                mode === 'withdraw'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>Withdraw / Airtime</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('deposit')}
              className={`py-2 px-4 text-xs font-semibold rounded-md transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                mode === 'deposit'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <ArrowDownLeft className="w-4 h-4" />
              <span>Deposit Funds</span>
            </button>
          </div>

          {mode === 'withdraw' ? (
            <form onSubmit={handleWithdraw} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setWithdrawChannel('bank')}
                  className={`p-3 rounded-lg border text-left transition-colors cursor-pointer flex items-center gap-2.5 ${
                    withdrawChannel === 'bank'
                      ? 'border-emerald-600 bg-emerald-50/60 dark:bg-emerald-950/30 text-slate-900 dark:text-white'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Landmark className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="text-xs font-semibold">Bank Payout</span>
                </button>
                <button
                  type="button"
                  onClick={() => setWithdrawChannel('airtime')}
                  className={`p-3 rounded-lg border text-left transition-colors cursor-pointer flex items-center gap-2.5 ${
                    withdrawChannel === 'airtime'
                      ? 'border-emerald-600 bg-emerald-50/60 dark:bg-emerald-950/30 text-slate-900 dark:text-white'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Smartphone className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="text-xs font-semibold">Flip to Airtime</span>
                </button>
              </div>

              <div>
                <label htmlFor="withdraw-amount" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Amount (₦)
                </label>
                <input
                  id="withdraw-amount"
                  type="number"
                  min={500}
                  step={100}
                  required
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              {withdrawChannel === 'bank' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="bank-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Bank Name
                    </label>
                    <select
                      id="bank-name"
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    >
                      <option value="GTBank">GTBank</option>
                      <option value="Access Bank">Access Bank</option>
                      <option value="Zenith Bank">Zenith Bank</option>
                      <option value="UBA">UBA</option>
                      <option value="OPay">OPay</option>
                      <option value="Kuda Bank">Kuda Bank</option>
                      <option value="PalmPay">PalmPay</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="account-number" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Account Number
                    </label>
                    <input
                      id="account-number"
                      type="text"
                      required
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                      placeholder="10-digit NUBAN"
                      className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="carrier" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Mobile Carrier
                    </label>
                    <select
                      id="carrier"
                      value={network}
                      onChange={(e) => setNetwork(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    >
                      <option value="MTN">MTN Nigeria</option>
                      <option value="Airtel">Airtel</option>
                      <option value="Glo">Glo</option>
                      <option value="9mobile">9mobile</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="phone-number" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Mobile Number
                    </label>
                    <input
                      id="phone-number"
                      type="tel"
                      required
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="0801 234 5678"
                      className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 px-4 text-sm font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors cursor-pointer"
              >
                {busy
                  ? 'Processing...'
                  : withdrawChannel === 'bank'
                    ? 'Withdraw to Bank Account'
                    : 'Send Instant Airtime'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleDeposit} className="space-y-4">
              <div>
                <label htmlFor="deposit-amount" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Deposit Amount (₦)
                </label>
                <input
                  id="deposit-amount"
                  type="number"
                  min={100}
                  step={100}
                  required
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
                <div className="mt-2 flex flex-wrap gap-2">
                  {[1000, 2500, 5000, 10000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setDepositAmount(String(preset))}
                      className="px-3 py-1 text-xs font-mono rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      {formatNaira(preset)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="deposit-method" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Funding Method
                  </label>
                  <select
                    id="deposit-method"
                    value={depositMethod}
                    onChange={(e) => setDepositMethod(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  >
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Debit Card">Debit Card</option>
                    <option value="USSD Instant">USSD Instant</option>
                    <option value="Airtime Swap">Airtime Swap</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="deposit-note" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Sender Reference / Note
                  </label>
                  <input
                    id="deposit-note"
                    type="text"
                    value={depositSource}
                    onChange={(e) => setDepositSource(e.target.value)}
                    placeholder="e.g. GTBank Top-up"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 px-4 text-sm font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors cursor-pointer"
              >
                {busy ? 'Processing...' : 'Confirm Deposit'}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Unified Financial Ledger */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Transaction & Payout Ledger
          </h2>
          <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
            {(
              [
                ['all', 'All'],
                ['deposit', 'Deposits'],
                ['withdrawal', 'Withdrawals'],
                ['task_reward', 'Tasks'],
                ['referral_reward', 'Referrals'],
              ] as [HistoryFilter, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setHistoryFilter(id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  historyFilter === id
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No transactions recorded for this filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 px-4">Destination / Source</th>
                  <th className="py-3 px-4">Reference</th>
                  <th className="py-3 pl-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {filteredTransactions.map((tx) => {
                  const isDebit = tx.type === 'withdrawal';
                  return (
                    <tr key={tx.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 pr-4 font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {new Date(tx.createdAtMs).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-4 text-slate-900 dark:text-slate-100 capitalize whitespace-nowrap">
                        {tx.type.replace('_', ' ')}
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">{tx.method}</td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400">{tx.destination}</td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-500 dark:text-slate-400">
                        {tx.reference}
                      </td>
                      <td
                        className={`py-3.5 pl-4 text-right font-mono tabular-nums font-semibold whitespace-nowrap ${
                          isDebit
                            ? 'text-slate-900 dark:text-slate-100'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {isDebit ? '-' : '+'}
                        {formatNaira(tx.amount)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
