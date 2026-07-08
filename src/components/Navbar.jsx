import { useWalletStore } from '../store/walletStore';
import { disconnectWallet } from '../services/walletService';

export default function Navbar({ activeTab = 'polls', setActiveTab }) {
  const { wallet, walletName, clearWallet } = useWalletStore();

  const handleDisconnect = () => {
    disconnectWallet();
    clearWallet();
  };

  return (
    <nav className="bg-slate-900/90 backdrop-blur-md border-b border-cyan-500/20 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => setActiveTab && setActiveTab('polls')}>
            <span className="text-3xl">🗳️</span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl md:text-2xl font-black text-white tracking-tight">
                  Stellar <span className="text-cyan-400">Live Polls</span>
                </h1>
                <span className="px-2 py-0.5 text-[10px] font-black tracking-wider uppercase bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 rounded-full shadow-md">
                  🟠 Level 3
                </span>
              </div>
              <p className="text-[10px] text-gray-400 hidden sm:block">Soroban Multi-Contract DApp</p>
            </div>
          </div>
        </div>

        {wallet && setActiveTab && (
          <div className="flex items-center justify-center gap-1.5 bg-slate-950/80 p-1 rounded-xl border border-cyan-500/20">
            <button
              onClick={() => setActiveTab('polls')}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all duration-200 flex items-center gap-1.5 ${
                activeTab === 'polls'
                  ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20'
                  : 'text-gray-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              🗳️ Active Polls
            </button>
            <button
              onClick={() => setActiveTab('rewards')}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all duration-200 flex items-center gap-1.5 ${
                activeTab === 'rewards'
                  ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20'
                  : 'text-gray-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              🏆 Voter Rewards & XP
            </button>
            <button
              onClick={() => setActiveTab('events')}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all duration-200 flex items-center gap-1.5 ${
                activeTab === 'events'
                  ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/20'
                  : 'text-gray-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-green-400 animate-ping mr-1" />
              ⚡ Event Stream
            </button>
          </div>
        )}

        <div className="flex items-center justify-end gap-3">
          {wallet ? (
            <div className="flex items-center gap-3">
              <div className="hidden lg:block text-right">
                <p className="text-[10px] text-gray-400 uppercase tracking-wider">Connected ({walletName || 'Freighter'})</p>
                <p className="text-xs font-mono font-bold text-cyan-400">
                  {wallet.address?.slice(0, 6)}...{wallet.address?.slice(-4)}
                </p>
              </div>
              <button
                onClick={handleDisconnect}
                className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg text-xs font-bold transition duration-200"
              >
                Disconnect
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </nav>
  );
}