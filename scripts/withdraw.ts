import { network } from "hardhat";
import fs from "node:fs";

const ESCROW = "0x5dB9cc51fa816cD9FE55a346dE1e2bf7f67ea5bE";
const TUSD8 = "0x456569838f1d43009A91ebA4263147Afd7233483";

const { ethers } = await network.connect("qday");
const s = JSON.parse(fs.readFileSync("livetest-state.json", "utf8"));
const payee = new ethers.Wallet(s.payeeKey, ethers.provider);

const escrow = new ethers.Contract(ESCROW, ["function withdraw(uint256 id)"], payee);
const token = new ethers.Contract(TUSD8, ["function balanceOf(address) view returns (uint256)"], payee);

const tx = await escrow.withdraw(s.id); await tx.wait();
console.log("6. withdraw (by payee):", tx.hash);
console.log("   payee tUSD8 balance:", Number(await token.balanceOf(payee.address)) / 1e6, "(should be 0.5)");