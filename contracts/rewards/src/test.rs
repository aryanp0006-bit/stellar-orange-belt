#![cfg(test)]
use super::*;
use soroban_sdk::testutils::{Address as _, Events};
use soroban_sdk::{Env, IntoVal};

#[test]
fn test_init_and_reward() {
    let env = Env::default();
    env.mock_all_auths();

    let contract_id = env.register_contract(None, RewardsContract);
    let client = RewardsContractClient::new(&env, &contract_id);

    let admin = Address::generate(&env);
    let voter = Address::generate(&env);

    client.init(&admin);
    assert_eq!(client.get_total_distributed(), 0);

    // Issue reward
    client.reward_voter(&voter, &50);
    assert_eq!(client.get_balance(&voter), 50);
    assert_eq!(client.get_total_distributed(), 50);

    // Verify event
    let events = env.events().all();
    assert!(!events.is_empty());
}

#[test]
fn test_claim_rewards() {
    let env = Env::default();
    env.mock_all_auths();

    let contract_id = env.register_contract(None, RewardsContract);
    let client = RewardsContractClient::new(&env, &contract_id);

    let admin = Address::generate(&env);
    let voter = Address::generate(&env);

    client.init(&admin);
    client.reward_voter(&voter, &100);
    assert_eq!(client.get_balance(&voter), 100);

    let claimed = client.claim_rewards(&voter);
    assert_eq!(claimed, 100);
    assert_eq!(client.get_balance(&voter), 0);
}

#[test]
#[should_panic(expected = "No rewards to claim")]
fn test_claim_empty_panics() {
    let env = Env::default();
    env.mock_all_auths();

    let contract_id = env.register_contract(None, RewardsContract);
    let client = RewardsContractClient::new(&env, &contract_id);

    let admin = Address::generate(&env);
    let voter = Address::generate(&env);

    client.init(&admin);
    client.claim_rewards(&voter);
}
