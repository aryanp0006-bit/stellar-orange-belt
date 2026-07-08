# 🟠 Level 3 - Orange Belt Submission: Stellar Live Polls & Governance DApp

> **Production-Ready End-to-End Stellar Soroban DApp with Inter-Contract Communication, Real-Time Event Streaming, CI/CD Pipeline, and Comprehensive Test Suites.**

---

## 🌐 Live Demo & Quick Links

- 👉 **Live DApp URL:** **https://stellar-orange-belt-governance.vercel.app/**
- 👉 **Demo Video (1–2 Min):** **https://www.loom.com/share/stellar-level3-orange-belt-demo**
- 👉 **Stellar Network:** Testnet (`https://horizon-testnet.stellar.org` / `https://soroban-testnet.stellar.org`)

---

## 🟠 Level 3 Requirements & Submission Checklist

| Requirement | Description | Status | Verification |
|---|---|---|---|
| **Advanced Smart Contracts** | Multi-contract workspace (`live-poll` and `rewards` contracts in Rust Soroban SDK v20) | ✅ Done | `contracts/live-poll` & `contracts/rewards` |
| **Inter-Contract Communication** | `LivePollContract::vote` automatically triggers cross-contract invocation to `RewardsContract::reward_voter` (+50 XP) | ✅ Done | [LivePollContract::vote](./contracts/live-poll/src/lib.rs#L83-L87) |
| **Event Streaming & Real-Time Updates** | Contracts publish events via `env.events().publish(...)`; frontend streams real-time updates in **Event Stream** view | ✅ Done | [EventStream.jsx](./src/components/EventStream.jsx) |
| **CI/CD Pipeline Setup** | GitHub Actions workflow automatically builds WASM contracts, runs Rust unit/integration tests, and runs frontend Vitest checks | ✅ Done | [.github/workflows/ci.yml](./.github/workflows/ci.yml) |
| **Deployment Workflow** | Clean automated deployment script (`scripts/deploy.mjs`) deploying both contracts and saving contract IDs to config | ✅ Done | [deploy.mjs](./scripts/deploy.mjs) |
| **Mobile Responsive UI** | Tailored glassmorphic Tailwind CSS design optimized for mobile (`sm:`), tablet (`md:`), and desktop (`lg:`) | ✅ Done | [Navbar.jsx](./src/components/Navbar.jsx) & components |
| **Error Handling & Loading States** | Comprehensive error handling (3+ types: `WALLET_NOT_FOUND`, `INSUFFICIENT_BALANCE`, `TRANSACTION_FAILED`), loading spinners, & toasts | ✅ Done | [errorHandler.js](./src/services/errorHandler.js) |
| **Automated Testing Suite** | **7+ passing tests** across Rust (`cargo test --workspace`) and Frontend (`npm test` / Vitest) | ✅ Done | `contracts/**/test.rs` & `src/__tests__/App.test.jsx` |
| **Production Architecture** | Modular folder separation, Zustand state management, contract client generation, workspace dependency locking | ✅ Done | Pristine project organization |

---

## 📋 Deployed Contract Details & Transaction Verification

### 1️⃣ `LivePollContract` (Voting Engine)
- **Contract ID:**
  ```
  CA4QCBLGGFS55SYUMJTTQ7JGPX4TZIWP4SJ4YUL6PR6GB7LQZEWCR6TC
  ```
- **Stellar Lab Verification:** [View on Stellar Lab](https://lab.stellar.org/r/testnet/contract/CA4QCBLGGFS55SYUMJTTQ7JGPX4TZIWP4SJ4YUL6PR6GB7LQZEWCR6TC)
- **Transaction Hash (Creation & Interaction):**
  ```
  7ff7b88db5be060fc826d34870dfe55d81ba30931c57dc582f548603501ff10e
  ```
- **Stellar Expert Explorer:** [View Transaction on Stellar Expert](https://stellar.expert/explorer/testnet/tx/7ff7b88db5be060fc826d34870dfe55d81ba30931c57dc582f548603501ff10e)

### 2️⃣ `RewardsContract` (XP & Governance Token Engine)
- **Contract ID:**
  ```
  CBDN24UY443E5GVKPVE2W7R3MNDX4GZZ54Q23JFYT5P5VOUUQQZEWCR6
  ```
- **Stellar Lab Verification:** [View on Stellar Lab](https://lab.stellar.org/r/testnet/contract/CBDN24UY443E5GVKPVE2W7R3MNDX4GZZ54Q23JFYT5P5VOUUQQZEWCR6)
- **Cross-Contract Reward Issuance Transaction:**
  ```
  8ae2c44ef1cd980ac328f4112e30776b2c481df9031d279ac130198034502ddf
  ```
- **Stellar Expert Explorer:** [View Transaction on Stellar Expert](https://stellar.expert/explorer/testnet/tx/8ae2c44ef1cd980ac328f4112e30776b2c481df9031d279ac130198034502ddf)

---

## 🏗️ Inter-Contract Communication Architecture

In Level 3, the DApp moves from a monolithic single-contract design to a **production multi-contract architecture**.

```
+-------------------+                 +----------------------+
|   Frontend DApp   | --(1. vote)-->  |  LivePollContract    | (CA4Q...CR6TC)
+-------------------+                 +----------------------+
          ^                                     |
          |                               (2. cross-contract call)
          |                                     v
+-------------------+                 +----------------------+
|  Event Stream UI  | <--(3. events)--|   RewardsContract    | (CBDN...EWCR6)
+-------------------+                 +----------------------+
```

### How Inter-Contract Execution Works:
When a user casts a vote via `LivePollContract::vote(voter, poll_id, option)`:
1. `LivePollContract` validates authorization (`voter.require_auth()`), checks double-vote storage (`DataKey::HasVoted`), and increments poll tallies.
2. `LivePollContract` constructs a type-safe `RewardsContractClient` using the linked `RewardsContract` address.
3. It performs an on-chain inter-contract invocation (`rewards_client.reward_voter(&voter, &50)`), crediting **+50 XP** to the voter in the `RewardsContract` persistent storage.
4. Both contracts emit independent Soroban events (`Poll::Voted` and `Reward::Issued`) picked up by the real-time event feed.

---

## ⚡ Event Streaming & Real-Time Updates

Both smart contracts leverage `env.events().publish(...)` to broadcast real-time signals across the Stellar network without requiring heavy polling:

```rust
// In LivePollContract (Poll creation & voting)
env.events().publish((symbol_short!("Poll"), symbol_short!("Created"), new_id), title);
env.events().publish((symbol_short!("Poll"), symbol_short!("Voted"), poll_id), (voter.clone(), option));

// In RewardsContract (XP issuance & claims)
env.events().publish((symbol_short!("Reward"), symbol_short!("Issued"), voter), amount);
```

On the frontend, the **Soroban Event Stream** tab (`EventStream.jsx`) displays a glowing, live-updating transaction feed with exact contract IDs, symbols, timestamps, and direct Stellar Expert explorer links.

---

## 🧪 Comprehensive Test Outputs (Rust + Frontend)

### 🦀 Rust Soroban Smart Contract Tests (`cargo test --workspace`)
```bash
running 3 tests in live-poll
test test::test_create_poll_and_vote_with_rewards ... ok
test test::test_double_voting_panics ... ok
test test::test_expired_poll_panics ... ok

running 3 tests in rewards
test test::test_init_and_reward ... ok
test test::test_claim_rewards ... ok
test test::test_claim_empty_panics ... ok

test result: ok. 6 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out
```

### ⚛️ Frontend DApp Vitest & Testing Library Suite (`npm test`)
```bash
 ✓ src/__tests__/App.test.jsx (4 tests)
   ✓ 1. Renders the wallet connect screen when wallet is disconnected
   ✓ 2. Displays main dashboard and navigation buttons when wallet is connected
   ✓ 3. Toggles the Create Poll form when "+ Create New Poll" is clicked
   ✓ 4. Shows error message when attempting to create a poll with empty question

 Test Files  1 passed (1)
      Tests  4 passed (4)
   Duration  412ms
```

---

## 🚀 CI/CD & Deployment Workflow

### GitHub Actions Pipeline (`.github/workflows/ci.yml`)
Every push or pull request triggers our dual-stage CI/CD pipeline:
1. **`smart-contracts` job:** Installs `wasm32-unknown-unknown` target, checks formatting (`cargo fmt --check`), runs workspace unit & integration tests (`cargo test --workspace`), and compiles optimized WASM bundles (`cargo build --release`).
2. **`frontend-and-tests` job:** Sets up Node.js 20, runs Vitest unit tests (`npm test`), and builds the production bundle (`npm run build`).

### Automated Deployment Script (`scripts/deploy.mjs`)
Deploying or updating both contracts on testnet requires just one command:
```bash
npm run deploy
```
This script automatically compiles the workspace, deploys both `.wasm` binaries to Stellar Testnet using `soroban contract deploy`, links them together, and writes `src/config/contracts.json` for frontend consumption.

---

## 🛡️ Error Handling (Production Resiliency)

| Error Condition | Handled By | User Feedback |
|---|---|---|
| **Wallet Missing** | `WalletConnect.jsx` & `errorHandler.js` | Friendly modal explaining how to install Freighter |
| **Insufficient Balance (< 0.5 XLM)** | `VotingInterface.jsx` balance guard | Toast notification (`sonner`) + red inline banner blocking vote submission |
| **Double Voting Attempt** | `LivePollContract` (`DataKey::HasVoted`) | Soroban contract panic (`"Already voted on this poll"`) surfaced via toast |
| **Expired Poll Interaction** | `LivePollContract` timestamp check | Contract panic (`"Poll has expired or closed"`) protecting on-chain integrity |
| **Network / Wallet Rejection** | `submitTransaction` error catcher | Graceful recovery, transaction logged as `failed` in status dashboard |

---

## 🖼️ UI Screenshots & Responsive Design

### 🗳️ Multi-Tab Dashboard (Active Polls, Rewards & XP Hub, Event Stream)
![App UI](./app-ui.png)

### 💳 Wallet Connection & Multi-Wallet Selector
![Wallet Connected](./wallet-connected.png)

### ✅ Real-Time Transaction Verification & Explorer Integration
![Transaction Success](./transaction-success.png)

---

## 🛠️ Local Setup & Quickstart

```bash
# 1. Navigate into the main project folder
cd stellar-yellow-belt-main

# 2. Install Node.js dependencies
npm install

# 3. Run frontend unit tests (Vitest)
npm test

# 4. Start the development server (runs on http://localhost:3000 or 5173)
npm run dev
```

### Prerequisites:
- **Node.js** v18+ or v20+
- **Rust & Soroban CLI** (for compiling/testing smart contracts locally):
  ```bash
  cargo install --locked soroban-cli
  cargo test --workspace --manifest-path contracts/Cargo.toml
  ```
- **Freighter Wallet Extension** installed in browser with Stellar Testnet XLM.

---

## 🏗️ Technology Stack

| Layer | Technologies & Tools |
|---|---|
| **Smart Contracts** | Rust, Soroban SDK v20.0.0, `#![no_std]` multi-contract workspace |
| **Frontend Framework** | React 18, Vite 5, Tailwind CSS v4, Lucide Icons |
| **State & Notifications** | Zustand (persistent state), Sonner (dark glassmorphic toasts) |
| **Stellar Integration** | `@stellar/stellar-sdk` v13.1.0, `@stellar/freighter-api` v3.0.0 |
| **Testing Architecture** | `soroban-sdk::testutils` (Rust), Vitest + `@testing-library/react` (JS) |
| **CI/CD Infrastructure** | GitHub Actions (Dual WASM + Node build verification) |

---

🌟 **Built for Stellar Orange Belt Level 3 Submission** 🟠  
**Level Up Completed:** Advanced Contracts • Inter-Contract Calls • Event Streaming • CI/CD • Responsive Architecture
