import { network } from "hardhat";

const REGISTRY = "0x3765616D1F56915104A6a4A96d5948b115dFB062";
const ESCROW = "0x5dB9cc51fa816cD9FE55a346dE1e2bf7f67ea5bE";
const TUSD8 = "0x456569838f1d43009A91ebA4263147Afd7233483";

const { ethers } = await network.connect("qday");
const [me] = await ethers.getSigners();

const registry = new ethers.Contract(REGISTRY, [
  "function register(string name)",
  "function lookup(string name) view returns (address)",
], me);
const escrow = new ethers.Contract(ESCROW, [
  "function deposit(string name, uint256 amount) returns (uint256)",
  "function cancel(uint256 id)",
  "function withdraw(uint256 id)",
], me);
const token = new ethers.Contract(TUSD8, [
  "function approve(address,uint256) returns (bool)",
  "function balanceOf(address) view returns (uint256)",
], me);

const bal = async () => Number(await token.balanceOf(me.address)) / 1e6;
const name = "safepaydemo" + Math.floor(Date.now() / 1000);
const half = 500000n;

console.log("Account:", me.address, "| tUSD8 balance:", await bal());
if ((await bal()) < 1) throw new Error("Need at least 1 tUSD8 in this account");

let tx = await registry.register(name); await tx.wait();
console.log("1. register:", tx.hash);
console.log("   lookup ->", await registry.lookup(name), "(should be your address)");

tx = await token.approve(ESCROW, 2n * half); await tx.wait();
console.log("2. approve:", tx.hash);

const id1 = await escrow.deposit.staticCall(name, half);
tx = await escrow.deposit(name, half); await tx.wait();
console.log("3. deposit #1 (id " + id1 + "):", tx.hash);

const id2 = await escrow.deposit.staticCall(name, half);
tx = await escrow.deposit(name, half); await tx.wait();
console.log("4. deposit #2 (id " + id2 + "):", tx.hash);
console.log("   balance after deposits:", await bal());

tx = await escrow.cancel(id1); await tx.wait();
console.log("5. cancel #1:", tx.hash);
console.log("   balance after cancel:", await bal(), "(should be +0.5)");

console.log("Escrow id " + id2 + " is open. Wait 10+ minutes, then run withdraw.");
