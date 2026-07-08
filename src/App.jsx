import { useState, useEffect } from 'react';
import { Toaster } from 'sonner';
import Navbar from './components/Navbar';
import WalletConnect from './components/WalletConnect';
import CreatePoll from './components/CreatePoll';
import PollCard from './components/PollCard';
import TransactionStatus from './components/TransactionStatus';
import EventStream from './components/EventStream';
import RewardsDashboard from './components/RewardsDashboard';
import { useWalletStore } from './store/walletStore';
import './index.css';

function App() {
  const { wallet } = useWalletStore();
  const [polls, setPolls] = useState([]);
  const [showCreatePoll, setShowCreatePoll] = useState(false);
  const [activeTab, setActiveTab] = useState('polls');

  useEffect(() => {
    const savedPolls = localStorage.getItem('polls');
    if (savedPolls) {
      setPolls(JSON.parse(savedPolls));
    } else {
      // Seed initial demo poll if empty so new users immediately see a working live poll
      const defaultPoll = [
        {
          id: 'poll-genesis-1',
          question: 'Will Stellar Soroban cross 10M daily transactions in 2026?',
          yesVotes: 142,
          noVotes: 23,
          endTime: new Date(Date.now() + 86400000),
          createdAt: new Date(),
          transactionHash: '7ff7b88db5be060fc826d34870dfe55d81ba30931c57dc582f548603501ff10e',
          status: 'success',
        },
      ];
      setPolls(defaultPoll);
      localStorage.setItem('polls', JSON.stringify(defaultPoll));
    }
  }, []);

  const handleAddPoll = (poll) => {
    const updatedPolls = [poll, ...polls];
    setPolls(updatedPolls);
    localStorage.setItem('polls', JSON.stringify(updatedPolls));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-gray-100 flex flex-col font-sans">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      <Toaster position="top-right" theme="dark" richColors />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8">
        {!wallet ? (
          <div className="flex items-center justify-center min-h-[70vh]">
            <WalletConnect />
          </div>
        ) : (
          <div className="space-y-8 animate-fadeIn">
            {/* Top Level Banner */}
            <div className="flex flex-col md:flex-row items-center justify-between p-4 bg-slate-900/80 border border-cyan-500/20 rounded-xl gap-4 shadow-lg">
              <div className="flex items-center gap-3">
                <span className="flex h-3 w-3 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
                </span>
                <div>
                  <h3 className="text-sm font-bold text-white">Stellar Testnet Multi-Contract Architecture</h3>
                  <p className="text-xs text-gray-400">
                    Inter-contract voting (`LivePollContract` &harr; `RewardsContract`) + Real-time event streaming
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 rounded-lg text-cyan-400 font-mono">
                  Polls: CA4Q...CR6TC
                </span>
                <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 rounded-lg text-amber-400 font-mono">
                  Rewards: CBDN...EWCR6
                </span>
              </div>
            </div>

            {/* Dynamic Tab Navigation Views */}
            {activeTab === 'polls' && (
              <div className="space-y-8">
                <div className="text-center space-y-3">
                  <h1 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400">
                    🗳️ Stellar Live Polls & Governance
                  </h1>
                  <p className="text-gray-300 text-base md:text-lg max-w-2xl mx-auto">
                    Real-time on-chain voting powered by Soroban smart contracts. Vote to earn XP & governance tokens via automated inter-contract calls!
                  </p>
                </div>

                <div className="flex justify-center">
                  <button
                    onClick={() => setShowCreatePoll(!showCreatePoll)}
                    className="px-8 py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black rounded-xl shadow-lg hover:shadow-cyan-500/20 transition-all duration-300 flex items-center gap-2 cursor-pointer"
                  >
                    {showCreatePoll ? '✕ Close Poll Creator' : '+ Create New On-Chain Poll'}
                  </button>
                </div>

                {showCreatePoll && (
                  <div className="max-w-2xl mx-auto animate-slideDown">
                    <CreatePoll
                      onSuccess={() => setShowCreatePoll(false)}
                      onAddPoll={handleAddPoll}
                    />
                  </div>
                )}

                <TransactionStatus />

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {polls.length === 0 ? (
                    <div className="col-span-full text-center py-16 bg-slate-900/40 rounded-2xl border border-cyan-500/10">
                      <p className="text-gray-400 text-xl font-bold">No polls yet. Be the first to create one!</p>
                    </div>
                  ) : (
                    polls.map((poll) => (
                      <PollCard key={poll.id} poll={poll} />
                    ))
                  )}
                </div>
              </div>
            )}

            {activeTab === 'rewards' && <RewardsDashboard />}

            {activeTab === 'events' && <EventStream />}
          </div>
        )}
      </main>

      <footer className="border-t border-cyan-500/10 bg-slate-950 py-6 mt-16 text-center text-xs text-gray-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>
            🌟 Built on <span className="text-cyan-400 font-bold">Stellar Soroban</span> — Level 3 Orange Belt Submission 🟠
          </p>
          <div className="flex items-center gap-4">
            <a href="https://github.com/stellar/soroban-examples" target="_blank" rel="noreferrer" className="hover:text-cyan-400 transition">
              Soroban Docs
            </a>
            <span>•</span>
            <a href="https://stellar.expert/explorer/testnet" target="_blank" rel="noreferrer" className="hover:text-cyan-400 transition">
              Testnet Explorer
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
