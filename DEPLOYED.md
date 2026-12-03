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

## Lattice attestation, 3 Dec 2026

LatticeAttestation: 0xD6EB3A09D6Aa6A5E189b15Ae298C3b7EA61a9BA9
Verifier wallet: 0x8ECDEb08421DcbF854254A4c254E71E2Da558b7A
Sample business name: SAMPLE Acacia Traders (demo only)

1. Fund sample business gas: 0xa53c4dc950ac0fa9f0bf680055bb8520f08b13c751c11693c65a1a4de00744a3
2. Sample business registers: 0x97d56812cc86aae6458349c5c743f06b2e2dcd9ae0d1a3520c15cd69dbb64c42
3. Lattice attests: 0x7145abd67dd4719badf8078740f9ea1422f95ab220f2930c1b6067836b01eb02
