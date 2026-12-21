# Web3 privacy decision record

Status: design decision — do not enable mainnet transfers yet.

## Product requirements

- Web3 is an optional rail. A sender must still be able to gift without a wallet.
- Initial stablecoin candidate: USDC on Base.
- Recipients control the wallet to which eligible USDC gifts are claimed.
- No platform token, staking, lending, yield or speculative features.
- Do not store names, emails, phone numbers, messages or identity documents on-chain.

## Strong-privacy constraint

A direct wallet-to-contract transfer is not anonymous. Public chain data can expose the sender wallet address, recipient/claim address, token, amount and transaction timing. Hiding the sender label in the website database does not hide the sender on-chain.

Therefore the first Web3 release must not use a simple direct transferFrom(sender, contract, amount) flow while marketing strong sender privacy.

## Required design before contract implementation

1. Decide whether the Web3 sender privacy promise is "anonymous to recipient in the product UI" or stronger protection against chain analysis. Do not use the word anonymous without defining the threat model.
2. Evaluate an independently operated relayer / payment processor that can accept deposits and submit batched or relayed transfers without exposing a sender's wallet as the recipient-facing gift identity.
3. Assess whether the relayer creates custody, money-transmission, exchange or virtual-asset-service obligations. Non-custodial wording is not a legal exemption.
4. Evaluate metadata leakage: amount uniqueness, transaction timing, network fees, wallet funding history and claim timing.
5. Require independent contract and operational security review before mainnet.
6. Start on Base Sepolia with test USDC only. Never ask a user for a seed phrase or private key.

## Candidate claim model

- Gift intent receives a random opaque identifier off-chain.
- The contract stores only a commitment and token accounting data, never personal data or message text.
- The recipient proves control of the claim destination using a signed challenge.
- Claim authorization is one-time and replay-resistant.
- Emergency pause is limited and transparent; upgrade authority and admin powers must be documented.
- The off-chain gift ledger is the recipient-facing record and contains no sender wallet address.

This is a design gate, not a claim that privacy-preserving Web3 gifting is already implemented.
