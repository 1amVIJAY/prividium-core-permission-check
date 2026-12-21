# Prividium Core permission check

This repository holds the evidence for my article "What are the alternatives to ZKsync Prividium?".

I wanted to see what three kinds of caller get from the access layer of Prividium Core: an anonymous caller, an ordinary user and an administrator.

## Setup

- Code tested: [matter-labs/prividium-core](https://github.com/matter-labs/prividium-core) at commit `4f1347d8b42928777afad8902300037e3fbf54e5`
- Windows laptop with WSL, Node 22.16.0, pnpm 10.28.1, PostgreSQL 18 in a container
- Settings changed from the example file: see `env_changes.txt`
- Upstream node for the second round: a local Hyperledger Besu node

Besu is a stand-in. It is not a ZKsync chain, so these results describe only Core's permission layer in front of a plain EVM node.

## Result (`eth_getBalance` of an address the caller does not own)

| Caller | Result |
| --- | --- |
| Besu directly, no authentication | balance returned |
| Core, anonymous | error -32090, authentication required |
| Core, ordinary user | error -32001, Forbidden |
| Core, zone-level administrator | balance returned |

The ordinary user could still read its own balance.

The administrator result is expected: its role carries `full_sequencer_rpc_access`. From reading the code (not tested), an organization-scoped role with the same permission does not get this full access.

## Files

Setup and accounts:

- `prividium_core_commit.txt`: commit tested, plus the scripts I added to the clone
- `env_changes.txt`: changed settings
- `besu_setup.txt`: Besu image digest, start command and genesis file (single QBFT validator)
- `second_wallet_signin.txt`: a wallet with no account could not sign in
- `create_user2.txt`: administrator creates the ordinary user
- `signin_test_admin_rerun.txt`: administrator sign-in, showing the role

First round, with no upstream node:

- `outsider_test.txt`: anonymous calls
- `authenticated_admin_test.txt`: administrator calls
- `authenticated_user_test.txt`: ordinary user calls

The internal errors (-32603) in this round happen because Core had no node to talk to. They are not permission decisions.

Second round, with Besu:

- `besu_outsider_test.txt`: Besu queried directly
- `besu_upstream_anonymous_test.txt`: anonymous calls through Core
- `besu_upstream_user_test.txt`: ordinary user calls through Core
- `besu_upstream_admin_test.txt`: administrator calls through Core
- `denial_events_excerpt.txt`: log lines showing why calls were denied
- `nonce_stack_excerpt.txt`: first-round log lines showing the ordinary user's call failing at the nonce lookup

## Scripts

The files in `scripts/` were run from `packages/prividium-sdk` inside the Prividium Core clone, with the API on `http://localhost:8000`.

| Order | Script | What it does |
| --- | --- | --- |
| 1 | `gen-wallet.mts` | makes the administrator test wallet |
| 2 | `signin-test.mts` | signs in as administrator |
| 3 | `signin-user2.mts` | makes a second wallet and tries to sign in |
| 4 | `create-user2.mts` | creates the ordinary user |
| 5 | `rpc-user-test.mts` | runs the calls as the ordinary user |
| 6 | `rpc-auth-test.mts` | runs the calls as the administrator |

Before running them, create the folder `~/prividium-secrets`. Add the address printed by step 1 to `CRYPTO_NATIVE_ADMIN_WALLETS`, then restart the API. The addresses written inside the scripts are from my run, so change them for yours.

No private keys are stored in this repository.

## Limits

- Only the ownership rule for `eth_getBalance` was tested.
- Local setup with default seed data.
- The commercial Prividium applications, a real ZKsync sequencer, proofs and anchoring to Ethereum were not tested.
- The Besu node ran open, with no RPC authentication. This says nothing about how Besu behaves when secured.
