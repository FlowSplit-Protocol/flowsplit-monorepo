#![no_std]
use soroban_sdk::{
    contract, contractimpl, token, Address, Env, Vec
};

mod types;
use types::{DataKey, SplitRoute, Stream};

#[contract]
pub struct FlowSplitContract;

#[contractimpl]
impl FlowSplitContract {
    /// Creates a new Stream that will distribute tokens over a period of time.
    ///
    /// # Arguments
    /// * `env` - The Soroban execution environment.
    /// * `sender` - The address funding and creating this stream.
    /// * `token` - The address of the token being streamed (e.g. USDC).
    /// * `total_amount` - The total amount of tokens to stream (e.g. 100_0000000 for 100 USDC).
    /// * `start_ledger` - The ledger sequence when the stream begins vesting.
    /// * `end_ledger` - The ledger sequence when the stream fully vests.
    /// * `routes` - A list of SplitRoutes containing the receivers and their % shares.
    pub fn create_stream(
        env: Env,
        sender: Address,
        token: Address,
        total_amount: i128,
        start_ledger: u32,
        end_ledger: u32,
        routes: Vec<SplitRoute>,
    ) -> u64 {
        // 1. Authorization: Ensure the transaction is signed by the `sender`.
        // This prevents someone else from creating a stream that pulls YOUR tokens.
        sender.require_auth();

        // 2. Validate inputs.
        // A stream must have a positive duration, meaning the end ledger must be strictly greater than the start.
        if start_ledger >= end_ledger {
            panic!("End ledger must be after start ledger");
        }
        
        // Ensure total amount is greater than zero
        if total_amount <= 0 {
            panic!("Amount must be positive");
        }

        // Validate that the routes sum to exactly 10,000 BPS (100%).
        let mut total_bps: u32 = 0;
        for route in routes.iter() {
            total_bps += route.share_bps;
        }
        if total_bps != 10000 {
            panic!("Routes must sum to exactly 10000 BPS (100%)");
        }

        // 3. Transfer the tokens from the sender to this contract.
        // We create a token client which allows us to interact with the standard token contract interface.
        let token_client = token::Client::new(&env, &token);
        // Transfer the total_amount to the contract's own address (`env.current_contract_address()`).
        token_client.transfer(&sender, &env.current_contract_address(), &total_amount);

        // 4. Generate a unique ID for this stream.
        // We retrieve the current StreamCount from storage. If it doesn't exist, default to 0.
        let mut stream_id: u64 = env.storage().persistent().get(&DataKey::StreamCount).unwrap_or(0);
        stream_id += 1;
        // Save the new stream_id counter so the next stream gets a different ID.
        env.storage().persistent().set(&DataKey::StreamCount, &stream_id);

        // 5. Build and save the Stream object.
        let stream = Stream {
            sender,
            token,
            total_amount,
            claimed_amount: 0, // No tokens have been claimed yet
            start_ledger,
            end_ledger,
            routes,
        };
        
        // Save the stream persistently so we can load it later when someone claims.
        env.storage().persistent().set(&DataKey::Stream(stream_id), &stream);

        // Return the generated stream ID
        stream_id
    }

    /// Updates the split percentages or receivers for an active stream.
    /// Note: This affects future claims.
    pub fn update_splits(
        env: Env,
        stream_id: u64,
        new_routes: Vec<SplitRoute>,
    ) {
        // 1. Load the existing stream from storage.
        // If it doesn't exist, we panic.
        let mut stream: Stream = env.storage().persistent().get(&DataKey::Stream(stream_id))
            .expect("Stream does not exist");

        // 2. Authorization: Only the creator (sender) of the stream can update its splits.
        stream.sender.require_auth();

        // 3. Validate new routes sum to exactly 10,000 BPS (100%).
        let mut total_bps: u32 = 0;
        for route in new_routes.iter() {
            total_bps += route.share_bps;
        }
        if total_bps != 10000 {
            panic!("New routes must sum to exactly 10000 BPS");
        }

        // 4. Update the routes on the stream struct and save it back to storage.
        stream.routes = new_routes;
        env.storage().persistent().set(&DataKey::Stream(stream_id), &stream);
    }

    /// Calculates how many tokens have vested (unlocked) and distributes them to the receivers based on the splits.
    /// Anyone can call this function to push the vested tokens to the receivers!
    pub fn claim_stream(env: Env, stream_id: u64) {
        // 1. Load the stream.
        let mut stream: Stream = env.storage().persistent().get(&DataKey::Stream(stream_id))
            .expect("Stream does not exist");

        // 2. Determine the current ledger.
        let current_ledger = env.ledger().sequence();

        // 3. Math to calculate the total vested (claimable) amount so far.
        let total_vested: i128;
        if current_ledger < stream.start_ledger {
            // Stream hasn't started yet.
            total_vested = 0;
        } else if current_ledger >= stream.end_ledger {
            // Stream has completely finished. All tokens are unlocked.
            total_vested = stream.total_amount;
        } else {
            // Stream is in progress. Calculate the fraction of time elapsed.
            // Rust does integer division by default.
            // Note: We cast ledgers to i128 to match the token amount type and avoid overflow during multiplication.
            let elapsed = (current_ledger - stream.start_ledger) as i128;
            let total_duration = (stream.end_ledger - stream.start_ledger) as i128;

            // Important: Always multiply first, then divide!
            // If we did (elapsed / duration) first, the integer math would round down to 0!
            total_vested = (stream.total_amount * elapsed) / total_duration;
        }

        // 4. Calculate how much we should pay out RIGHT NOW.
        // Since people can call claim_stream multiple times, we only pay out what hasn't been claimed yet.
        let amount_to_pay_now = total_vested - stream.claimed_amount;

        // If there's nothing new to pay, just return.
        if amount_to_pay_now <= 0 {
            return;
        }

        // 5. Distribute the `amount_to_pay_now` to all the receivers according to their splits.
        let token_client = token::Client::new(&env, &stream.token);
        let contract_address = env.current_contract_address();

        for route in stream.routes.iter() {
            // Calculate this specific receiver's share.
            // Since we use Basis Points (BPS), we multiply by their share and divide by 10,000.
            // Again: multiply first, then divide to prevent 0-rounding errors!
            let receiver_amount = (amount_to_pay_now * (route.share_bps as i128)) / 10000;

            if receiver_amount > 0 {
                // Transfer tokens from this contract to the receiver.
                token_client.transfer(&contract_address, &route.receiver, &receiver_amount);
            }
        }

        // 6. Update the total claimed amount and save the modified stream back to storage.
        stream.claimed_amount += amount_to_pay_now;
        env.storage().persistent().set(&DataKey::Stream(stream_id), &stream);
    }
}
