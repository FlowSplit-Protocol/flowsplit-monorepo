#![no_std]
use soroban_sdk::{contracttype, Address, Vec};

/// Represents a single route for funds to be split to.
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct SplitRoute {
    /// The receiver of the funds.
    pub receiver: Address,
    /// The share this receiver gets, represented in Basis Points (BPS).
    /// 1 BPS = 0.01%, so 10,000 BPS = 100%.
    pub share_bps: u32,
}

/// Represents an active stream of tokens from a sender to multiple receivers.
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Stream {
    /// The creator and funder of the stream.
    pub sender: Address,
    /// The token being streamed (e.g., USDC).
    pub token: Address,
    /// The total amount of tokens locked in this stream to be distributed over time.
    pub total_amount: i128,
    /// The total amount of tokens that have ALREADY been distributed to receivers.
    pub claimed_amount: i128,
    /// The ledger sequence number when the stream starts.
    pub start_ledger: u32,
    /// The ledger sequence number when the stream ends.
    pub end_ledger: u32,
    /// A list of receivers and their percentage shares.
    pub routes: Vec<SplitRoute>,
}

/// The keys used to store data in the smart contract's persistent storage.
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum DataKey {
    /// Stores the current stream ID counter (so we can generate unique IDs).
    StreamCount,
    /// Stores a Stream struct, mapped to its unique ID (u64).
    Stream(u64),
}
