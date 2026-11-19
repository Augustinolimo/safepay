import { network } from "hardhat";

const TUSD8 = "0x456569838f1d43009A91ebA4263147Afd7233483";

const { ethers } = await network.connect("qday");
const [deployer] = await ethers.getSigners();
console.log("Deployer:", deployer.address);

const registry = await ethers.deployContract("PayeeRegistry");
await registry.waitForDeployment();
const registryAddress = await registry.getAddress();
console.log("PayeeRegistry:", registryAddress);

const escrow = await ethers.deployContract("SafePayEscrow", [TUSD8, registryAddress]);
await escrow.waitForDeployment();
console.log("SafePayEscrow:", await escrow.getAddress());
