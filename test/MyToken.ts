import hre from "hardhat";
import { expect } from "chai";
import type { MyToken } from "../typechain-types";
import type { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";

const mintingAmount = 100n;
const decimals = 18n;
const totalSupply = mintingAmount * 10n ** decimals;

describe("My Token", () => {
  let myTokenC: MyToken;
  let signer0: HardhatEthersSigner;
  let signer1: HardhatEthersSigner;

  beforeEach(async () => {
    [signer0, signer1] = await hre.ethers.getSigners();
    myTokenC = await hre.ethers.deployContract("MyToken", [
      "MyToken",
      "MT",
      decimals,
      mintingAmount,
    ]);
    await myTokenC.waitForDeployment();
  });

  describe("Basic state value check", () => {
    it("should return the token name", async () => {
      expect(await myTokenC.name()).to.equal("MyToken");
    });

    it("should return the symbol", async () => {
      expect(await myTokenC.symbol()).to.equal("MT");
    });

    it("should return the decimals", async () => {
      expect(await myTokenC.decimals()).to.equal(decimals);
    });

    it("should have a total supply of 100 MT", async () => {
      expect(await myTokenC.totalSupply()).to.equal(totalSupply);
    });
  });

  describe("Mint", () => {
    it("should mint all 100 MT to signer0", async () => {
      expect(await myTokenC.balanceOf(signer0.address)).to.equal(totalSupply);
    });
  });

  describe("Transfer", () => {
    it("should transfer 0.5 MT and emit Transfer", async () => {
      const amount = hre.ethers.parseUnits("0.5", decimals);
      await expect(myTokenC.transfer(amount, signer1.address))
        .to.emit(myTokenC, "Transfer")
        .withArgs(signer0.address, signer1.address, amount);

      expect(await myTokenC.balanceOf(signer1.address)).to.equal(amount);
    });

    it("should revert when the balance is insufficient", async () => {
      const amount = hre.ethers.parseUnits((mintingAmount + 1n).toString(), decimals);
      await expect(myTokenC.transfer(amount, signer1.address)).to.be.revertedWith(
        "insufficient balance"
      );
    });
  });

  describe("TransferFrom", () => {
    it("should emit Approval for signer1", async () => {
      const amount = hre.ethers.parseUnits("10", decimals);
      await expect(myTokenC.connect(signer0).approve(signer1.address, amount))
        .to.emit(myTokenC, "Approval")
        .withArgs(signer1.address, amount);
    });

    it("should revert when signer1 has no allowance", async () => {
      const amount = hre.ethers.parseUnits("1", decimals);
      await expect(
        myTokenC.connect(signer1).transferFrom(signer0.address, signer1.address, amount)
      ).to.be.revertedWith("insufficient allowance");
    });

    it("should let signer1 transfer 1 MT from signer0 to itself after approval", async () => {
      const amount = hre.ethers.parseUnits("1", decimals);

      // signer0이 signer1에게 1 MT를 옮길 권한을 부여한다.
      await myTokenC.connect(signer0).approve(signer1.address, amount);
      expect(await myTokenC.balanceOf(signer0.address)).to.equal(totalSupply);
      expect(await myTokenC.balanceOf(signer1.address)).to.equal(0n);

      // 승인받은 signer1이 직접 호출하고 자신의 주소로 받는다.
      await expect(
        myTokenC.connect(signer1).transferFrom(signer0.address, signer1.address, amount)
      )
        .to.emit(myTokenC, "Transfer")
        .withArgs(signer0.address, signer1.address, amount);

      expect(await myTokenC.balanceOf(signer0.address)).to.equal(totalSupply - amount);
      expect(await myTokenC.balanceOf(signer1.address)).to.equal(amount);
    });
  });
});
