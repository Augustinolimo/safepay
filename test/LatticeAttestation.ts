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

async function setup() {
  const [lattice, payee, stranger] = await ethers.getSigners();
  const reg = await ethers.deployContract("PayeeRegistry");
  const att = await ethers.deployContract("LatticeAttestation", [await reg.getAddress()]);
  await reg.connect(payee).register("sample shop");
  const hash = ethers.id("sample evidence");
  return { lattice, payee, stranger, att, hash };
}

describe("LatticeAttestation", function () {
  it("lets the verifier attest a registered name", async function () {
    const { payee, att, hash } = await setup();
    await att.attest("sample shop", hash);
    const s = await att.statusOf("sample shop");
    expect(s.state).to.equal(1n);
    expect(s.wallet).to.equal(payee.address);
    expect(s.evidenceHash).to.equal(hash);
  });

  it("rejects anyone else attesting, including the payee", async function () {
    const { payee, stranger, att, hash } = await setup();
    expect(await fails(att.connect(payee).attest("sample shop", hash))).to.equal(true);
    expect(await fails(att.connect(stranger).attest("sample shop", hash))).to.equal(true);
  });

  it("rejects an unregistered name and an empty hash", async function () {
    const { att, hash } = await setup();
    expect(await fails(att.attest("nobody", hash))).to.equal(true);
    expect(await fails(att.attest("sample shop", ethers.ZeroHash))).to.equal(true);
  });

  it("lets only the verifier revoke", async function () {
    const { stranger, att, hash } = await setup();
    await att.attest("sample shop", hash);
    expect(await fails(att.connect(stranger).revoke("sample shop"))).to.equal(true);
    await att.revoke("sample shop");
    expect((await att.statusOf("sample shop")).state).to.equal(2n);
  });
});
