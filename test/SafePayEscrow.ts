import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

const WINDOW = 10 * 60; // seconds
const AMOUNT = 5_000_000n; // 5 tUSD8 (6 decimals)

async function advance(seconds: number) {
  await ethers.provider.send("evm_increaseTime", [seconds]);
  await ethers.provider.send("evm_mine", []);
}

describe("SafePayEscrow", function () {
  async function setup() {
    const [payer, payee, stranger] = await ethers.getSigners();

    const registry = await ethers.deployContract("PayeeRegistry");
    const token = await ethers.deployContract("MockTUSD8");
    const escrow = await ethers.deployContract("SafePayEscrow", [
      await token.getAddress(),
      await registry.getAddress(),
    ]);

    await registry.connect(payee).register("amos");
    await token.mint(payer.address, 100_000_000n);
    await token.connect(payer).approve(await escrow.getAddress(), 100_000_000n);

    return { payer, payee, stranger, registry, token, escrow };
  }

  it("locks funds for a registered payee", async function () {
    const { payer, payee, token, escrow } = await setup();
    await escrow.connect(payer).deposit("amos", AMOUNT);

    const p = await escrow.payments(0);
    expect(p.payer).to.equal(payer.address);
    expect(p.payee).to.equal(payee.address);
    expect(p.amount).to.equal(AMOUNT);
    expect(await token.balanceOf(await escrow.getAddress())).to.equal(AMOUNT);
  });

  it("rejects a deposit to an unregistered name", async function () {
    const { payer, escrow } = await setup();
    await expect(escrow.connect(payer).deposit("nobody", AMOUNT)).to.be.revertedWith("Payee not registered");
  });

  it("rejects a zero amount", async function () {
    const { payer, escrow } = await setup();
    await expect(escrow.connect(payer).deposit("amos", 0)).to.be.revertedWith("Amount is zero");
  });

  it("rejects a deposit without approval", async function () {
    const { stranger, token, escrow } = await setup();
    await token.mint(stranger.address, AMOUNT);
    await expect(escrow.connect(stranger).deposit("amos", AMOUNT)).to.be.revertedWith("Insufficient allowance");
  });

  it("lets the payer cancel inside the window and refunds in full", async function () {
    const { payer, token, escrow } = await setup();
    const before = await token.balanceOf(payer.address);
    await escrow.connect(payer).deposit("amos", AMOUNT);
    await advance(WINDOW - 60);
    await escrow.connect(payer).cancel(0);

    expect(await token.balanceOf(payer.address)).to.equal(before);
    expect((await escrow.payments(0)).status).to.equal(2n); // Cancelled
  });

  it("blocks cancel after the window closes", async function () {
    const { payer, escrow } = await setup();
    await escrow.connect(payer).deposit("amos", AMOUNT);
    await advance(WINDOW + 1);
    await expect(escrow.connect(payer).cancel(0)).to.be.revertedWith("Cancel window closed");
  });

  it("blocks anyone but the payer from cancelling", async function () {
    const { payer, payee, stranger, escrow } = await setup();
    await escrow.connect(payer).deposit("amos", AMOUNT);
    await expect(escrow.connect(payee).cancel(0)).to.be.revertedWith("Only payer");
    await expect(escrow.connect(stranger).cancel(0)).to.be.revertedWith("Only payer");
  });

  it("blocks the payee from withdrawing inside the window", async function () {
    const { payer, payee, escrow } = await setup();
    await escrow.connect(payer).deposit("amos", AMOUNT);
    await expect(escrow.connect(payee).withdraw(0)).to.be.revertedWith("Cancel window still open");
  });

  it("lets the payee withdraw after the window", async function () {
    const { payer, payee, token, escrow } = await setup();
    await escrow.connect(payer).deposit("amos", AMOUNT);
    await advance(WINDOW + 1);
    await escrow.connect(payee).withdraw(0);

    expect(await token.balanceOf(payee.address)).to.equal(AMOUNT);
    expect((await escrow.payments(0)).status).to.equal(3n); // Withdrawn
  });

  it("blocks anyone but the payee from withdrawing", async function () {
    const { payer, stranger, escrow } = await setup();
    await escrow.connect(payer).deposit("amos", AMOUNT);
    await advance(WINDOW + 1);
    await expect(escrow.connect(stranger).withdraw(0)).to.be.revertedWith("Only payee");
    await expect(escrow.connect(payer).withdraw(0)).to.be.revertedWith("Only payee");
  });

  it("cannot be withdrawn twice or cancelled after withdrawal", async function () {
    const { payer, payee, escrow } = await setup();
    await escrow.connect(payer).deposit("amos", AMOUNT);
    await advance(WINDOW + 1);
    await escrow.connect(payee).withdraw(0);
    await expect(escrow.connect(payee).withdraw(0)).to.be.revertedWith("Not pending");
    await expect(escrow.connect(payer).cancel(0)).to.be.revertedWith("Not pending");
  });

  it("cannot be withdrawn after a cancel", async function () {
    const { payer, payee, escrow } = await setup();
    await escrow.connect(payer).deposit("amos", AMOUNT);
    await escrow.connect(payer).cancel(0);
    await advance(WINDOW + 1);
    await expect(escrow.connect(payee).withdraw(0)).to.be.revertedWith("Not pending");
  });
});