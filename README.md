# SafePay

**Confirmation of Payee for stablecoin payments on the QDay testnet.**

Built solo by Limo Chebon for the Aevum Builder Challenge #1 (Confirmation of Payee track).

**Live demo:** https://safepay-kappa-eight.vercel.app/ (read-only, no sign-in needed, QDay testnet)

**Source:** https://github.com/Augustinolimo/safepay

## The problem

On-chain payments go to a 42-character address. Pay one wrong character and the money is gone, and nobody checks that the wallet belongs to the person you meant to pay. Banks fixed this with Confirmation of Payee: you type a name and the system checks it before the money moves. Stablecoin payments have no equivalent.

## What SafePay does

1. **Payees register a name** against their wallet in an on-chain registry.
2. **Senders look up the name**, see the wallet it resolves to, and pay that wallet.
3. **The payment is held in escrow for a short cancel window.** If the sender spots a mistake, they cancel and get the money back. If not, the payee withdraws it.

The escrow has no admin key and there is no way for anyone to move funds except the sender (cancel) and the payee (withdraw).

## Architecture

| Contract | Role |
|---|---|
| `PayeeRegistry` | Maps a payee name to a wallet. The payee registers their own name. |
| `SafePayEscrow` | Holds tUSD8 deposits. The sender can cancel inside a 10-minute window. The payee withdraws after it. No admin. |
| `LatticeAttestation` | Lets the Lattice verifier wallet mark a registered name as verified, or revoke it. Stores a hash only. Cannot move funds. |
| `MockTUSD8` | Test token used by the local unit tests only. The live deployment uses the real tUSD8 on QDay. |

Network: QDay testnet (chain ID 44005), RPC `https://rpc-test.qday.info`, explorer `https://explorer-test.qday.info`. Contracts are compiled for the EVM Shanghai target.

## Core workflow

1. The payee calls the registry to claim a name for their wallet.
2. The sender approves the escrow to spend tUSD8.
3. The sender deposits to the payee. The escrow records the deposit and starts the cancel window.
4. Within the window the sender can cancel and the full amount returns to them.
5. After the window the payee withdraws.

`scripts/livetest.ts` runs this whole flow on QDay. The transactions are listed below.

## Technologies

Solidity, Hardhat 3 (from the Hardhat starter template), TypeScript, ethers.js, mocha.

## Run it yourself

```shell
npm install
npx hardhat test
```

To deploy or run the live test you need a funded QDay wallet. Set the key with `npx hardhat keystore set QDAY_PRIVATE_KEY`. Keys are never stored in this repo.

## Status and limits

- This is a hackathon prototype on a testnet. It has not been audited. Do not use it with real money.
- Names are first come, first served and there is no dispute process yet.
- The web page shows two levels: "Name registered" and "Identity verified by Lattice". Verification is a demonstration on a sample business, not a certification or real KYC. It relies on trusting the Lattice verifier wallet.

## Roadmap

- Name dispute and recovery process.
- A swappable registry interface so SafePay can use a shared identity registry if the network offers one later.
- Independent security review before any real-value use.

## License

MIT. See `LICENSE`.

---
# SafePay deployment (QDay testnet)

Network: QDay testnet (chainId 44005)
PayeeRegistry: 0x3765616D1F56915104A6a4A96d5948b115dFB062
SafePayEscrow: 0x5dB9cc51fa816cD9FE55a346dE1e2bf7f67ea5bE
tUSD8: 0x456569838f1d43009A91ebA4263147Afd7233483

## Live test, 1 Dec 2026

Sender wallet: 0x8ECDEb08421DcbF854254A4c254E71E2Da558b7A
Payee wallet: 0xe4eFF8d1E169635f8B83D7ff9F2d047CC14ea104

0. Fund payee gas: 0xc3146ecb664cbb411f4a9be003083c67b7366050d50232ea1cf14590b491f511
1. Register (by payee): 0x6346d47f5ce7c818f022fefa054816794f51226623449bb3516d60382bd81686
2. Approve: 0xf49bea1389f0911d55251aeac2c521a38da2992ad83cd6ea8b08bd513daa0fe3
3. Deposit #1 (id 0): 0x35ff485b34b09bd9bca719f6f9f039492479a6744698e9f178f981bac03309c3
4. Deposit #2 (id 1): 0x2db87cac2b7859379c567a13c6d7298518d60a4d512ba0cf7c757e937ef48bfa
5. Cancel #1: 0xee1804f62b6dc44cbb025bcd9e03bac99ad772f459b5c1ed9226a97bac59735b
   Sender balance went from 4 to 4.5 tUSD8 after the cancel.
6. Withdraw (by payee): 0x7a8dca4e65c9c0c4fcde9792894b521781ffa2d22ff4821997f72e6fc042cc3d

## Deployed contracts and evidence (QDay Aevum testnet, chain 44005)

- PayeeRegistry: https://explorer-test.qday.info/address/0x3765616D1F56915104A6a4A96d5948b115dFB062
- SafePayEscrow: https://explorer-test.qday.info/address/0x5dB9cc51fa816cD9FE55a346dE1e2bf7f67ea5bE
- LatticeAttestation: https://explorer-test.qday.info/address/0xD6EB3A09D6Aa6A5E189b15Ae298C3b7EA61a9BA9
- Transaction hashes: see [DEPLOYED.md](DEPLOYED.md)
- Tests: 19 passing (npx hardhat test)
