import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

async function fails(p: Promise<unknown>) {
  try {
    await p;
    return false;
  } catch {
    return true;
  }
}

describe("PayeeRegistry", function () {
  it("registers a name and looks it up", async function () {
    const [alice] = await ethers.getSigners();
    const reg = await ethers.deployContract("PayeeRegistry");
    await reg.connect(alice).register("kikwetu");
    expect(await reg.lookup("kikwetu")).to.equal(alice.address);
  });

  it("rejects a name that is already taken", async function () {
    const [alice, bob] = await ethers.getSigners();
    const reg = await ethers.deployContract("PayeeRegistry");
    await reg.connect(alice).register("kikwetu");
    expect(await fails(reg.connect(bob).register("kikwetu"))).to.equal(true);
  });

  it("rejects a second name from the same wallet", async function () {
    const [alice] = await ethers.getSigners();
    const reg = await ethers.deployContract("PayeeRegistry");
    await reg.connect(alice).register("first");
    expect(await fails(reg.connect(alice).register("second"))).to.equal(true);
  });
});