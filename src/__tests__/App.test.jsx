import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import App from '../App';
import { useWalletStore } from '../store/walletStore';
import { useTransactionStore } from '../store/transactionStore';

// Mock zustand stores
vi.mock('../store/walletStore', () => ({
  useWalletStore: vi.fn(),
}));

vi.mock('../store/transactionStore', () => ({
  useTransactionStore: vi.fn(),
}));

vi.mock('../services/contractService', () => ({
  createPoll: vi.fn().mockResolvedValue({ xdr: 'mock-xdr' }),
  votePoll: vi.fn().mockResolvedValue({ xdr: 'mock-vote-xdr' }),
  getPollResults: vi.fn().mockResolvedValue({ yes: 5, no: 2 }),
  submitTransaction: vi.fn().mockResolvedValue({ hash: 'mock-tx-hash', ledger: 123 }),
}));

describe('Stellar Live Polls & Rewards DApp - Level 3 Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useTransactionStore.mockReturnValue({
      transactions: [],
      addTransaction: vi.fn(),
      setCurrentTransaction: vi.fn(),
    });
  });

  it('1. Renders the wallet connect screen when wallet is disconnected', () => {
    useWalletStore.mockReturnValue({
      wallet: null,
      balance: 0,
      setWallet: vi.fn(),
      clearWallet: vi.fn(),
      loading: false,
      error: null,
    });

    render(<App />);
    expect(screen.getAllByText(/Live Polls/i)[0]).toBeInTheDocument();
    expect(screen.getByText(/Connect Wallet/i)).toBeInTheDocument();
  });

  it('2. Displays main dashboard and navigation buttons when wallet is connected', () => {
    useWalletStore.mockReturnValue({
      wallet: { address: 'GDTESTWALLETADDRESSFORSTELLARSOROBANDAPP1234567' },
      balance: 100,
      setWallet: vi.fn(),
      clearWallet: vi.fn(),
      loading: false,
      error: null,
    });

    render(<App />);
    expect(screen.getAllByText(/Live Polls/i)[0]).toBeInTheDocument();
    expect(screen.getByText(/\+ Create New On-Chain Poll/i)).toBeInTheDocument();
  });

  it('3. Toggles the Create Poll form when "+ Create New On-Chain Poll" is clicked', () => {
    useWalletStore.mockReturnValue({
      wallet: { address: 'GDTESTWALLETADDRESSFORSTELLARSOROBANDAPP1234567' },
      balance: 100,
      setWallet: vi.fn(),
      clearWallet: vi.fn(),
      loading: false,
      error: null,
    });

    render(<App />);
    const createBtn = screen.getByText(/\+ Create New On-Chain Poll/i);
    fireEvent.click(createBtn);

    expect(screen.getByText(/Create a New Poll/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/e.g. Will Bitcoin cross/i)).toBeInTheDocument();
  });

  it('4. Shows error message when attempting to create a poll with empty question', async () => {
    useWalletStore.mockReturnValue({
      wallet: { address: 'GDTESTWALLETADDRESSFORSTELLARSOROBANDAPP1234567' },
      balance: 100,
      setWallet: vi.fn(),
      clearWallet: vi.fn(),
      loading: false,
      error: null,
    });

    render(<App />);
    fireEvent.click(screen.getByText(/\+ Create New On-Chain Poll/i));

    const submitBtn = screen.getByText(/🚀 Create Poll/i);
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText(/Question cannot be empty/i)).toBeInTheDocument();
    });
  });
});
