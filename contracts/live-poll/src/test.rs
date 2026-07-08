#![cfg(test)]
use super::*;
use soroban_sdk::testutils::{Address as _, Events, Ledger};
use soroban_sdk::{Env, IntoVal, String};
use rewards::RewardsContract;

#[test]
fn test_create_poll_and_vote_with_rewards() {
    let env = Env::default();
    env.mock_all_auths();

    // Register rewards contract first
    let rewards_contract_id = env.register_contract(None, RewardsContract);
    let rewards_client = rewards::RewardsContractClient::new(&env, &rewards_contract_id);

    // Register live-poll contract
    let poll_contract_id = env.register_contract(None, LivePollContract);
    let poll_client = LivePollContractClient::new(&env, &poll_contract_id);

    let admin = Address::generate(&env);
    let creator = Address::generate(&env);
    let voter = Address::generate(&env);

    // Initialize both contracts
    rewards_client.init(&admin);
    poll_client.init(&admin, &rewards_contract_id);

    // Authorize live-poll in rewards contract so it can issue rewards
    rewards_client.authorize_poll(&poll_contract_id);

    // Create a poll
    let title = String::from_slice(&env, "Will Stellar flip XRP?");
    let poll_id = poll_client.create_poll(&creator, &title, &3600);
    assert_eq!(poll_id, 1);
    assert_eq!(poll_client.get_poll_count(), 1);

    // Cast a vote (1 = Yes)
    poll_client.vote(&voter, &poll_id, &1);

    // Verify poll results
    let poll = poll_client.get_poll(&poll_id);
    assert_eq!(poll.yes_votes, 1);
    assert_eq!(poll.no_votes, 0);

    // Verify cross-contract reward was issued to voter (50 XP)
    assert_eq!(rewards_client.get_balance(&voter), 50);

    // Verify events were published
    let events = env.events().all();
    assert!(events.len() >= 2);
}

#[test]
#[should_panic(expected = "Already voted on this poll")]
fn test_double_voting_panics() {
    let env = Env::default();
    env.mock_all_auths();

    let rewards_contract_id = env.register_contract(None, RewardsContract);
    let rewards_client = rewards::RewardsContractClient::new(&env, &rewards_contract_id);

    let poll_contract_id = env.register_contract(None, LivePollContract);
    let poll_client = LivePollContractClient::new(&env, &poll_contract_id);

    let admin = Address::generate(&env);
    let creator = Address::generate(&env);
    let voter = Address::generate(&env);

    rewards_client.init(&admin);
    poll_client.init(&admin, &rewards_contract_id);
    rewards_client.authorize_poll(&poll_contract_id);

    let title = String::from_slice(&env, "Test double vote");
    let poll_id = poll_client.create_poll(&creator, &title, &3600);

    poll_client.vote(&voter, &poll_id, &1);
    // Second vote should panic
    poll_client.vote(&voter, &poll_id, &2);
}

#[test]
#[should_panic(expected = "Poll has expired or closed")]
fn test_expired_poll_panics() {
    let env = Env::default();
    env.mock_all_auths();

    let rewards_contract_id = env.register_contract(None, RewardsContract);
    let poll_contract_id = env.register_contract(None, LivePollContract);
    let poll_client = LivePollContractClient::new(&env, &poll_contract_id);

    let admin = Address::generate(&env);
    let creator = Address::generate(&env);
    let voter = Address::generate(&env);

    poll_client.init(&admin, &rewards_contract_id);

    let title = String::from_slice(&env, "Expired Poll");
    let poll_id = poll_client.create_poll(&creator, &title, &10); // 10 seconds

    // Advance ledger time past expiration
    env.ledger().with_mut(|info| {
        info.timestamp += 20;
    });

    poll_client.vote(&voter, &poll_id, &1);
}
