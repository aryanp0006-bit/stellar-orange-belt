#![no_std]
use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short, Address, Env, String, Symbol,
};
use rewards::RewardsContractClient;

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Poll {
    pub id: u64,
    pub creator: Address,
    pub title: String,
    pub yes_votes: u64,
    pub no_votes: u64,
    pub end_time: u64,
    pub is_active: bool,
}

#[contracttype]
#[derive(Clone)]
pub enum DataKey {
    Admin,
    RewardsContract,
    PollCount,
    Poll(u64),
    HasVoted(u64, Address),
}

#[contract]
pub struct LivePollContract;

#[contractimpl]
impl LivePollContract {
    /// Initialize the poll contract with an admin and the linked rewards contract address
    pub fn init(env: Env, admin: Address, rewards_contract: Address) {
        if env.storage().instance().has(&DataKey::Admin) {
            panic!("Already initialized");
        }
        admin.require_auth();
        env.storage().instance().set(&DataKey::Admin, &admin);
        env.storage().instance().set(&DataKey::RewardsContract, &rewards_contract);
        env.storage().instance().set(&DataKey::PollCount, &0u64);
    }

    /// Create a new live poll with a title and duration in seconds
    pub fn create_poll(env: Env, creator: Address, title: String, duration_secs: u64) -> u64 {
        creator.require_auth();

        let count: u64 = env.storage().instance().get(&DataKey::PollCount).unwrap_or(0);
        let new_id = count + 1;
        env.storage().instance().set(&DataKey::PollCount, &new_id);

        let current_time = env.ledger().timestamp();
        let end_time = current_time + duration_secs;

        let poll = Poll {
            id: new_id,
            creator: creator.clone(),
            title: title.clone(),
            yes_votes: 0,
            no_votes: 0,
            end_time,
            is_active: true,
        };

        env.storage().persistent().set(&DataKey::Poll(new_id), &poll);

        // Emit real-time event
        env.events().publish(
            (symbol_short!("Poll"), symbol_short!("Created"), new_id),
            title,
        );

        new_id
    }

    /// Cast a vote (1 for Yes, 2 for No) and trigger cross-contract XP reward issuance
    pub fn vote(env: Env, voter: Address, poll_id: u64, option: u32) {
        voter.require_auth();

        // Check double voting
        let voted_key = DataKey::HasVoted(poll_id, voter.clone());
        if env.storage().persistent().has(&voted_key) {
            panic!("Already voted on this poll");
        }

        let poll_key = DataKey::Poll(poll_id);
        let mut poll: Poll = env
            .storage()
            .persistent()
            .get(&poll_key)
            .expect("Poll not found");

        if !poll.is_active || env.ledger().timestamp() > poll.end_time {
            panic!("Poll has expired or closed");
        }

        if option == 1 {
            poll.yes_votes += 1;
        } else if option == 2 {
            poll.no_votes += 1;
        } else {
            panic!("Invalid voting option. Must be 1 (Yes) or 2 (No)");
        }

        env.storage().persistent().set(&voted_key, &true);
        env.storage().persistent().set(&poll_key, &poll);

        // Emit event for real-time frontend streaming
        env.events().publish(
            (symbol_short!("Poll"), symbol_short!("Voted"), poll_id),
            (voter.clone(), option),
        );

        // Cross-Contract Communication: Issue 50 XP reward points via RewardsContract
        if let Some(rewards_address) = env.storage().instance().get::<_, Address>(&DataKey::RewardsContract) {
            let rewards_client = RewardsContractClient::new(&env, &rewards_address);
            rewards_client.reward_voter(&voter, &50u64);
        }
    }

    /// Retrieve full poll details by ID
    pub fn get_poll(env: Env, poll_id: u64) -> Poll {
        env.storage()
            .persistent()
            .get(&DataKey::Poll(poll_id))
            .expect("Poll not found")
    }

    /// Get total number of created polls
    pub fn get_poll_count(env: Env) -> u64 {
        env.storage().instance().get(&DataKey::PollCount).unwrap_or(0)
    }
}

#[cfg(test)]
mod test;
