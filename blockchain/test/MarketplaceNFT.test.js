const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MarketplaceNFT", function () {
  let nftContract;
  let owner;
  let addr1;
  let addr2;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();

    const MarketplaceNFT = await ethers.getContractFactory("MarketplaceNFT");
    nftContract = await MarketplaceNFT.deploy();
  });

  describe("Deployment", function () {
    it("Should set the correct name and symbol", async function () {
      expect(await nftContract.name()).to.equal("Marketplace NFT");
      expect(await nftContract.symbol()).to.equal("MNFT");
    });

    it("Should set the deployer as owner", async function () {
      expect(await nftContract.owner()).to.equal(owner.address);
    });

    it("Should start with zero total supply", async function () {
      expect(await nftContract.totalSupply()).to.equal(0);
    });
  });

  describe("Minting", function () {
    it("Should mint a new NFT with correct tokenId", async function () {
      const uri = "ipfs://QmTestHash";
      const royaltyFee = 250; // 2.5%

      await expect(
        nftContract.mintNFT(addr1.address, uri, addr1.address, royaltyFee)
      )
        .to.emit(nftContract, "NFTMinted")
        .withArgs(addr1.address, 0, uri);

      expect(await nftContract.ownerOf(0)).to.equal(addr1.address);
      expect(await nftContract.tokenURI(0)).to.equal(uri);
      expect(await nftContract.totalSupply()).to.equal(1);
    });

    it("Should increment tokenId on multiple mints", async function () {
      await nftContract.mintNFT(addr1.address, "ipfs://1", addr1.address, 250);
      await nftContract.mintNFT(addr2.address, "ipfs://2", addr2.address, 300);

      expect(await nftContract.totalSupply()).to.equal(2);
      expect(await nftContract.ownerOf(0)).to.equal(addr1.address);
      expect(await nftContract.ownerOf(1)).to.equal(addr2.address);
    });

    it("Should revert when minting to zero address", async function () {
      await expect(
        nftContract.mintNFT(
          ethers.ZeroAddress,
          "ipfs://test",
          addr1.address,
          250
        )
      ).to.be.revertedWith("Cannot mint to zero address");
    });

    it("Should revert when URI is empty", async function () {
      await expect(
        nftContract.mintNFT(addr1.address, "", addr1.address, 250)
      ).to.be.revertedWith("URI cannot be empty");
    });

    it("Should revert when royalty exceeds 10%", async function () {
      await expect(
        nftContract.mintNFT(addr1.address, "ipfs://test", addr1.address, 1001)
      ).to.be.revertedWith("Royalty cannot exceed 10%");
    });

    it("Should set royalties correctly", async function () {
      const royaltyFee = 500; // 5%
      await nftContract.mintNFT(
        addr1.address,
        "ipfs://test",
        addr2.address,
        royaltyFee
      );

      const salePrice = ethers.parseEther("1");
      const [receiver, royaltyAmount] = await nftContract.royaltyInfo(
        0,
        salePrice
      );

      expect(receiver).to.equal(addr2.address);
      expect(royaltyAmount).to.equal(
        (salePrice * BigInt(royaltyFee)) / BigInt(10000)
      );
    });
  });

  describe("Token Management", function () {
    beforeEach(async function () {
      await nftContract.mintNFT(
        addr1.address,
        "ipfs://test",
        addr1.address,
        250
      );
    });

    it("Should check if token exists", async function () {
      expect(await nftContract.exists(0)).to.be.true;
      expect(await nftContract.exists(999)).to.be.false;
    });

    it("Should allow owner to burn their token", async function () {
      await nftContract.connect(addr1).burn(0);
      expect(await nftContract.exists(0)).to.be.false;
    });

    it("Should revert when non-owner tries to burn", async function () {
      await expect(nftContract.connect(addr2).burn(0)).to.be.revertedWith(
        "Only token owner can burn"
      );
    });
  });

  describe("ERC165 Interface Support", function () {
    it("Should support ERC721 interface", async function () {
      // ERC721 interface ID: 0x80ac58cd
      expect(await nftContract.supportsInterface("0x80ac58cd")).to.be.true;
    });

    it("Should support ERC2981 (Royalty) interface", async function () {
      // ERC2981 interface ID: 0x2a55205a
      expect(await nftContract.supportsInterface("0x2a55205a")).to.be.true;
    });
  });
});
