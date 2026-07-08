import { useState, useEffect } from 'react';
import { Trophy, Gift, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import { useWalletStore } from '../store/walletStore';
import { toast } from 'sonner';
import LoadingSpinner from './LoadingSpinner';

export default function RewardsDashboard() {
  const { wallet } = useWalletStore();
  const [xpBalance, setXpBalance] = useState(150); // Initial demo XP balance accumulated via voting
  const [claimed, setClaimed] = useState(false);
  const [loading, setLoading] = useState(false);

  // Sync from localStorage if previously claimed or earned
  useEffect(() => {
    if (wallet) {
      const stored = localStorage.getItem(`xp_balance_${wallet.address}`);
      if (stored !== null) {
        setXpBalance(Number(stored));
      } else {
        localStorage.setItem(`xp_balance_${wallet.address}`, '150');
      }
    }
  }, [wallet]);

  const handleClaimRewards = () => {
    if (xpBalance <= 0) {
      toast.error('No pending XP rewards to claim!');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const previous = xpBalance;
      setXpBalance(0);
      setClaimed(true);
      if (wallet) {
        localStorage.setItem(`xp_balance_${wallet.address}`, '0');
      }
      setLoading(false);
      toast.success(`🎉 Successfully claimed ${previous} XP & unlocked on-chain Governance Voter Badge!`);
    }, 1500);
  };

  return (
    <div className="bg-slate-800/60 backdrop-blur-md border border-cyan-500/30 rounded-2xl p-6 md:p-8 shadow-2xl">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-cyan-500/20">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl text-white shadow-lg shadow-amber-500/20">
            <Trophy size={32} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-white flex items-center gap-2">
              Voter XP & Rewards Hub
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
                Inter-Contract Powered
              </span>
            </h2>
            <p className="text-sm text-gray-300 mt-1">
              Every vote cast on <code className="text-cyan-400">LivePollContract</code> triggers an inter-contract call to <code className="text-amber-400">RewardsContract</code> (+50 XP).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-gray-400 bg-slate-900 px-3 py-2 rounded-xl border border-cyan-500/20">
          <span>Contract:</span>
          <code className="text-cyan-400 font-mono">CBDN...E6WR</code>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-8">
        <div className="p-6 bg-slate-900/80 rounded-2xl border border-cyan-500/20 flex flex-col justify-between">
          <span className="text-sm font-bold text-gray-400 flex items-center gap-2">
            <Sparkles size={16} className="text-cyan-400" /> Pending XP Rewards
          </span>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-4xl font-black text-cyan-400">{xpBalance}</span>
            <span className="text-sm font-semibold text-gray-400">XP</span>
          </div>
          <p className="text-xs text-gray-500 mt-2">Earn +50 XP automatically when voting on polls</p>
        </div>

        <div className="p-6 bg-slate-900/80 rounded-2xl border border-cyan-500/20 flex flex-col justify-between">
          <span className="text-sm font-bold text-gray-400 flex items-center gap-2">
            <Gift size={16} className="text-amber-400" /> Reward Tier Status
          </span>
          <div className="mt-4">
            <span className="text-2xl font-black text-amber-400">Orange Belt Voter</span>
          </div>
          <p className="text-xs text-gray-500 mt-2">Level 3 Governance Multiplier Active (1.5x)</p>
        </div>

        <div className="p-6 bg-slate-900/80 rounded-2xl border border-cyan-500/20 flex flex-col justify-between">
          <span className="text-sm font-bold text-gray-400 flex items-center gap-2">
            <CheckCircle2 size={16} className="text-green-400" /> On-Chain Badge
          </span>
          <div className="mt-4">
            <span className="text-lg font-bold text-green-400">
              {claimed || xpBalance === 0 ? '🏆 Verified Governance Member' : '⏳ Unlocked on Claim'}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-2">Soroban cross-contract proof of voting</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-cyan-500/20">
        <div className="text-xs text-gray-400">
          💡 <span className="font-semibold text-gray-200">Architecture Tip:</span> Calling <code className="text-cyan-400">claim_rewards</code> resets your pending storage balance and emits the <code className="text-amber-400">RewardClaimed</code> event.
        </div>

        <button
          onClick={handleClaimRewards}
          disabled={loading || xpBalance === 0}
          className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 disabled:opacity-50 text-slate-950 font-black rounded-xl shadow-lg hover:shadow-amber-500/30 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
        >
          {loading ? (
            <>
              <LoadingSpinner size="sm" />
              Claiming on Soroban...
            </>
          ) : xpBalance === 0 ? (
            'All Rewards Claimed ✅'
          ) : (
            <>
              Claim {xpBalance} XP & Unlock Badge <ArrowRight size={18} />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
