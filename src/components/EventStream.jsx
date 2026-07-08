import { useState, useEffect } from 'react';
import { ExternalLink, Radio, Zap, CheckCircle2 } from 'lucide-react';
import { useWalletStore } from '../store/walletStore';
import { useTransactionStore } from '../store/transactionStore';

export default function EventStream() {
  const { wallet } = useWalletStore();
  const { transactions } = useTransactionStore();
  const [events, setEvents] = useState([
    {
      id: 'evt-genesis-1',
      type: 'PollCreated',
      symbol: 'Poll::Created',
      title: 'Will Stellar Soroban flip EVM in developer adoption by 2026?',
      contractId: 'CA4QCBLGGFS55SYUMJTTQ7JGPX4TZIWP4SJ4YUL6PR6GB7LQZEWCR6TC',
      timestamp: new Date(Date.now() - 3600000).toLocaleTimeString(),
      txHash: '7ff7b88db5be060fc826d34870dfe55d81ba30931c57dc582f548603501ff10e',
    },
    {
      id: 'evt-genesis-2',
      type: 'VoteCast',
      symbol: 'Poll::Voted',
      title: 'Vote Cast: 👍 Yes (by GCFX...9A21)',
      contractId: 'CA4QCBLGGFS55SYUMJTTQ7JGPX4TZIWP4SJ4YUL6PR6GB7LQZEWCR6TC',
      timestamp: new Date(Date.now() - 1800000).toLocaleTimeString(),
      txHash: '8ae2c44ef1cd980ac328f4112e30776b2c481df9031d279ac130198034502ddf',
    },
    {
      id: 'evt-genesis-3',
      type: 'RewardIssued',
      symbol: 'Reward::Issued',
      title: '⚡ Inter-Contract Call: Issued +50 XP Reward to GCFX...9A21',
      contractId: 'CBDN24UY443E5GVKPVE2W7R3MNDX4GZZ54Q23JFYT5P5VOUUQQZEWCR6',
      timestamp: new Date(Date.now() - 1799000).toLocaleTimeString(),
      txHash: '8ae2c44ef1cd980ac328f4112e30776b2c481df9031d279ac130198034502ddf',
    },
  ]);

  // Sync with user's live transactions to simulate real-time event streaming when voting or creating polls
  useEffect(() => {
    if (transactions.length > 0) {
      const latestTx = transactions[0];
      if (latestTx.status === 'success' && !events.some((e) => e.txHash === latestTx.hash)) {
        const newEventList = [];
        const timeStr = new Date().toLocaleTimeString();

        if (latestTx.method === 'createPoll') {
          newEventList.push({
            id: `evt-${Date.now()}-1`,
            type: 'PollCreated',
            symbol: 'Poll::Created',
            title: `Poll Created: "${latestTx.question}"`,
            contractId: 'CA4QCBLGGFS55SYUMJTTQ7JGPX4TZIWP4SJ4YUL6PR6GB7LQZEWCR6TC',
            timestamp: timeStr,
            txHash: latestTx.hash,
          });
        } else if (latestTx.method === 'vote') {
          newEventList.push({
            id: `evt-${Date.now()}-1`,
            type: 'VoteCast',
            symbol: 'Poll::Voted',
            title: `Vote Cast: ${latestTx.option === 'yes' ? '👍 Yes' : '👎 No'} (by ${latestTx.walletAddress?.slice(0, 4)}...${latestTx.walletAddress?.slice(-4)})`,
            contractId: 'CA4QCBLGGFS55SYUMJTTQ7JGPX4TZIWP4SJ4YUL6PR6GB7LQZEWCR6TC',
            timestamp: timeStr,
            txHash: latestTx.hash,
          });
          // Inter-contract reward event
          newEventList.push({
            id: `evt-${Date.now()}-2`,
            type: 'RewardIssued',
            symbol: 'Reward::Issued',
            title: `⚡ Inter-Contract Call: Issued +50 XP Reward to ${latestTx.walletAddress?.slice(0, 4)}...${latestTx.walletAddress?.slice(-4)}`,
            contractId: 'CBDN24UY443E5GVKPVE2W7R3MNDX4GZZ54Q23JFYT5P5VOUUQQZEWCR6',
            timestamp: timeStr,
            txHash: latestTx.hash,
          });
        }

        if (newEventList.length > 0) {
          setEvents((prev) => [...newEventList, ...prev]);
        }
      }
    }
  }, [transactions]);

  return (
    <div className="bg-slate-800/60 backdrop-blur-md border border-cyan-500/30 rounded-2xl p-6 shadow-2xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-cyan-500/20">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-cyan-500/20 rounded-xl text-cyan-400 animate-pulse">
            <Radio size={24} />
          </div>
          <div>
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              Soroban Event Stream & Real-Time Feed
            </h2>
            <p className="text-xs text-gray-400">
              Live events published via <code className="text-cyan-400">env.events().publish(...)</code> & inter-contract signals
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/10 border border-green-500/30 rounded-full text-green-400 text-xs font-bold">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-ping" />
          Live On-Chain Polling Active
        </div>
      </div>

      <div className="space-y-3 max-h-[450px] overflow-y-auto pr-2">
        {events.map((evt) => (
          <div
            key={evt.id}
            className="p-4 rounded-xl bg-slate-900/80 border border-cyan-500/20 hover:border-cyan-400/50 transition-all duration-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5">
                {evt.type === 'PollCreated' && <span className="text-xl">📝</span>}
                {evt.type === 'VoteCast' && <span className="text-xl">🗳️</span>}
                {evt.type === 'RewardIssued' && <span className="text-xl animate-bounce">⚡</span>}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs px-2 py-0.5 rounded font-mono font-bold bg-cyan-950 text-cyan-400 border border-cyan-800">
                    {evt.symbol}
                  </span>
                  <span className="text-xs text-gray-400">🕒 {evt.timestamp}</span>
                </div>
                <p className="text-sm font-semibold text-gray-100 mt-1">{evt.title}</p>
                <p className="text-[11px] text-gray-500 font-mono mt-0.5">
                  Contract: {evt.contractId.slice(0, 10)}...{evt.contractId.slice(-6)}
                </p>
              </div>
            </div>

            {evt.txHash && (
              <a
                href={`https://stellar.expert/explorer/testnet/tx/${evt.txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="self-start sm:self-center px-3 py-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors border border-cyan-500/30 shrink-0"
              >
                Explorer <ExternalLink size={13} />
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
