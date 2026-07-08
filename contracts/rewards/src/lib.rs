#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, symbol_short, Address, Env, Symbol};

#[contracttype]
#[derive(Clone)]
pub enum DataKey {
    Admin,
    AuthorizedPollContract,
    Balance(Address),
    TotalDistributed,
}

#[contract]
pub struct RewardsContract;

#[contractimpl]
impl RewardsContract {
    /// Initialize the rewards contract with an admin
    pub fn init(env: Env, admin: Address) {
        if env.storage().instance().has(&DataKey::Admin) {
            panic!("Already initialized");
        }
        admin.require_auth();
        env.storage().instance().set(&DataKey::Admin, &admin);
        env.storage().instance().set(&DataKey::TotalDistributed, &0u64);
    }

    /// Authorize a poll contract to issue rewards via inter-contract calls
    pub fn authorize_poll(env: Env, poll_contract: Address) {
        let admin: Address = env.storage().instance().get(&DataKey::Admin).expect("Not initialized");
        admin.require_auth();
        env.storage().instance().set(&DataKey::AuthorizedPollContract, &poll_contract);
    }

    /// Issue reward XP to a voter (invoked via inter-contract call from live-poll or directly by authorized poll contract)
    pub fn reward_voter(env: Env, voter: Address, amount: u64) {
        // Verify authorization if an authorized poll contract is set
        if let Some(authorized_poll) = env.storage().instance().get::<_, Address>(&DataKey::AuthorizedPollContract) {
            authorized_poll.require_auth();
        } else {
            // Otherwise fallback to voter/caller auth or admin auth
            // In testnet/demo mode without strict inter-contract auth, check voter or admin
            let admin: Option<Address> = env.storage().instance().get(&DataKey::Admin);
            if let Some(adm) = admin {
                adm.require_auth();
            }
        }

        let key = DataKey::Balance(voter.clone());
        let current_balance: u64 = env.storage().persistent().get(&key).unwrap_or(0);
        let new_balance = current_balance + amount;
        env.storage().persistent().set(&key, &new_balance);

        let total: u64 = env.storage().instance().get(&DataKey::TotalDistributed).unwrap_or(0);
        env.storage().instance().set(&DataKey::TotalDistributed, &(total + amount));

        // Event streaming for real-time updates
        env.events().publish(
            (symbol_short!("Reward"), symbol_short!("Issued"), voter),
            amount,
        );
    }

    /// Get the current accumulated XP reward points for a voter
    pub fn get_balance(env: Env, voter: Address) -> u64 {
        env.storage().persistent().get(&DataKey::Balance(voter)).unwrap_or(0)
    }

    /// Get total XP rewards distributed globally across all polls
    pub fn get_total_distributed(env: Env) -> u64 {
        env.storage().instance().get(&DataKey::TotalDistributed).unwrap_or(0)
    }

    /// Claim accumulated reward points (converts pending XP to claimed badge / reward status)
    pub fn claim_rewards(env: Env, voter: Address) -> u64 {
        voter.require_auth();
        let key = DataKey::Balance(voter.clone());
        let current_balance: u64 = env.storage().persistent().get(&key).unwrap_or(0);
        if current_balance == 0 {
            panic!("No rewards to claim");
        }

        env.storage().persistent().set(&key, &0u64);

        // Emit real-time event when rewards are claimed
        env.events().publish(
            (symbol_short!("Reward"), symbol_short!("Claimed"), voter),
            current_balance,
        );

        current_balance
    }
}

#[cfg(test)]
mod test;
