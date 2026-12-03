import { network } from "hardhat";

const REGISTRY = "0x3765616D1F56915104A6a4A96d5948b115dFB062";
const NAME = "SAMPLE Acacia Traders";

const { ethers } = await network.connect("qday");
const [lattice] = await ethers.getSigners();
console.log("Lattice verifier wallet:", lattice.address);

const registry = new ethers.Contract(REGISTRY, [
  "function register(string name)",
  "function lookup(string name) view returns (address)",
], lattice);
if ((await registry.lookup(NAME)) !== ethers.ZeroAddress) {
  throw new Error(NAME + " is already registered. Change NAME in this script.");
}

const att = await ethers.deployContract("LatticeAttestation", [REGISTRY]);
await att.waitForDeployment();
console.log("LatticeAttestation:", await att.getAddress());

// Throwaway wallet that plays the sample business
const business = ethers.Wallet.createRandom().connect(ethers.provider);
let tx = await lattice.sendTransaction({ to: business.address, value: ethers.parseEther("0.05") });
await tx.wait();
console.log("1. fund sample business gas:", tx.hash);

tx = await (registry.connect(business) as typeof registry).register(NAME);
await tx.wait();
console.log("2. sample business registers:", tx.hash);

// Demo record only. A real record would be salted and kept off-chain.
const evidence = ethers.id("DEMO evidence record for " + NAME);
tx = await att.attest(NAME, evidence);
await tx.wait();
console.log("3. Lattice attests:", tx.hash);
