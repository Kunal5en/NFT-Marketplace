const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("NFTMarketplace", function () {
  let marketplace;
  let nftContract;
  let owner;
  let seller;
  let buyer;
  let feeRecipient;
  let royaltyReceiver;

  const PLATFORM_FEE = 250; // 2.5%
  const ROYALTY_FEE = 500; // 5%

  beforeEach(async function () {
    [owner, seller, buyer, feeRecipient, royaltyReceiver] =
      await ethers.getSigners();

    // Deploy NFT contract
    const MarketplaceNFT = await ethers.getContractFactory("MarketplaceNFT");
    nftContract = await MarketplaceNFT.deploy();

    // Deploy Marketplace
    const NFTMarketplace = await ethers.getContractFactory("NFTMarketplace");
    marketplace = await NFTMarketplace.deploy(
      PLATFORM_FEE,
      feeRecipient.address
    );

    // Mint an NFT to seller
    await nftContract.mintNFT(
      seller.address,
      "ipfs://test",
      royaltyReceiver.address,
      ROYALTY_FEE
    );

    // Approve marketplace to transfer NFT
    await nftContract
      .connect(seller)
      .setApprovalForAll(marketplace.target, true);
  });

  describe("Deployment", function () {
    it("Should set the correct platform fee", async function () {
      expect(await marketplace.platformFee()).to.equal(PLATFORM_FEE);
    });

    it("Should set the correct fee recipient", async function () {
      expect(await marketplace.feeRecipient()).to.equal(feeRecipient.address);
    });

    it("Should revert if platform fee exceeds 10%", async function () {
      const NFTMarketplace = await ethers.getContractFactory("NFTMarketplace");
      await expect(
        NFTMarketplace.deploy(1001, feeRecipient.address)
      ).to.be.revertedWith("Platform fee cannot exceed 10%");
    });

    it("Should revert if fee recipient is zero address", async function () {
      const NFTMarketplace = await ethers.getContractFactory("NFTMarketplace");
      await expect(
        NFTMarketplace.deploy(PLATFORM_FEE, ethers.ZeroAddress)
      ).to.be.revertedWith("Fee recipient cannot be zero address");
    });
  });

  describe("Listing", function () {
    const LISTING_PRICE = ethers.parseEther("1");

    it("Should create a listing successfully", async function () {
      await expect(
        marketplace
          .connect(seller)
          .listNFT(nftContract.target, 0, LISTING_PRICE)
      )
        .to.emit(marketplace, "Listed")
        .withArgs(0, seller.address, nftContract.target, 0, LISTING_PRICE);

      const listing = await marketplace.getListing(0);
      expect(listing.seller).to.equal(seller.address);
      expect(listing.price).to.equal(LISTING_PRICE);
      expect(listing.active).to.be.true;
    });

    it("Should increment listing ID", async function () {
      await marketplace
        .connect(seller)
        .listNFT(nftContract.target, 0, LISTING_PRICE);

      // Mint another NFT
      await nftContract.mintNFT(
        seller.address,
        "ipfs://test2",
        royaltyReceiver.address,
        ROYALTY_FEE
      );
      await marketplace
        .connect(seller)
        .listNFT(nftContract.target, 1, LISTING_PRICE);

      expect(await marketplace.totalListings()).to.equal(2);
    });

    it("Should revert if price is zero", async function () {
      await expect(
        marketplace.connect(seller).listNFT(nftContract.target, 0, 0)
      ).to.be.revertedWith("Price must be greater than zero");
    });

    it("Should revert if caller is not the owner", async function () {
      await expect(
        marketplace.connect(buyer).listNFT(nftContract.target, 0, LISTING_PRICE)
      ).to.be.revertedWith("You are not the owner");
    });

    it("Should revert if marketplace is not approved", async function () {
      // Revoke approval
      await nftContract
        .connect(seller)
        .setApprovalForAll(marketplace.target, false);

      await expect(
        marketplace
          .connect(seller)
          .listNFT(nftContract.target, 0, LISTING_PRICE)
      ).to.be.revertedWith("Marketplace not approved");
    });
  });

  describe("Buying", function () {
    const LISTING_PRICE = ethers.parseEther("1");
    let listingId;

    beforeEach(async function () {
      const tx = await marketplace
        .connect(seller)
        .listNFT(nftContract.target, 0, LISTING_PRICE);
      const receipt = await tx.wait();
      listingId = 0;
    });

    it("Should execute a sale successfully", async function () {
      const sellerBalanceBefore = await ethers.provider.getBalance(
        seller.address
      );
      const feeRecipientBalanceBefore = await ethers.provider.getBalance(
        feeRecipient.address
      );
      const royaltyReceiverBalanceBefore = await ethers.provider.getBalance(
        royaltyReceiver.address
      );

      await expect(
        marketplace.connect(buyer).buyNFT(listingId, { value: LISTING_PRICE })
      ).to.emit(marketplace, "Sale");

      // Check NFT ownership transferred
      expect(await nftContract.ownerOf(0)).to.equal(buyer.address);

      // Check listing is inactive
      const listing = await marketplace.getListing(listingId);
      expect(listing.active).to.be.false;

      // Calculate expected amounts
      const platformFeeAmount =
        (LISTING_PRICE * BigInt(PLATFORM_FEE)) / BigInt(10000);
      const royaltyAmount =
        (LISTING_PRICE * BigInt(ROYALTY_FEE)) / BigInt(10000);
      const sellerProceeds = LISTING_PRICE - platformFeeAmount - royaltyAmount;

      // Verify payments
      const sellerBalanceAfter = await ethers.provider.getBalance(
        seller.address
      );
      const feeRecipientBalanceAfter = await ethers.provider.getBalance(
        feeRecipient.address
      );
      const royaltyReceiverBalanceAfter = await ethers.provider.getBalance(
        royaltyReceiver.address
      );

      expect(sellerBalanceAfter - sellerBalanceBefore).to.equal(sellerProceeds);
      expect(feeRecipientBalanceAfter - feeRecipientBalanceBefore).to.equal(
        platformFeeAmount
      );
      expect(
        royaltyReceiverBalanceAfter - royaltyReceiverBalanceBefore
      ).to.equal(royaltyAmount);
    });

    it("Should revert if listing is not active", async function () {
      await marketplace.connect(seller).cancelListing(listingId);

      await expect(
        marketplace.connect(buyer).buyNFT(listingId, { value: LISTING_PRICE })
      ).to.be.revertedWith("Listing is not active");
    });

    it("Should revert if payment is incorrect", async function () {
      await expect(
        marketplace
          .connect(buyer)
          .buyNFT(listingId, { value: ethers.parseEther("0.5") })
      ).to.be.revertedWith("Incorrect payment amount");
    });

    it("Should revert if buyer is the seller", async function () {
      await expect(
        marketplace.connect(seller).buyNFT(listingId, { value: LISTING_PRICE })
      ).to.be.revertedWith("Cannot buy your own NFT");
    });
  });

  describe("Cancelling Listings", function () {
    const LISTING_PRICE = ethers.parseEther("1");
    let listingId;

    beforeEach(async function () {
      await marketplace
        .connect(seller)
        .listNFT(nftContract.target, 0, LISTING_PRICE);
      listingId = 0;
    });

    it("Should cancel a listing successfully", async function () {
      await expect(marketplace.connect(seller).cancelListing(listingId))
        .to.emit(marketplace, "ListingCancelled")
        .withArgs(listingId);

      const listing = await marketplace.getListing(listingId);
      expect(listing.active).to.be.false;
    });

    it("Should revert if caller is not the seller", async function () {
      await expect(
        marketplace.connect(buyer).cancelListing(listingId)
      ).to.be.revertedWith("Only seller can cancel");
    });

    it("Should revert if listing is already inactive", async function () {
      await marketplace.connect(seller).cancelListing(listingId);

      await expect(
        marketplace.connect(seller).cancelListing(listingId)
      ).to.be.revertedWith("Listing is not active");
    });
  });

  describe("Updating Listings", function () {
    const LISTING_PRICE = ethers.parseEther("1");
    const NEW_PRICE = ethers.parseEther("2");
    let listingId;

    beforeEach(async function () {
      await marketplace
        .connect(seller)
        .listNFT(nftContract.target, 0, LISTING_PRICE);
      listingId = 0;
    });

    it("Should update listing price successfully", async function () {
      await expect(
        marketplace.connect(seller).updateListingPrice(listingId, NEW_PRICE)
      )
        .to.emit(marketplace, "ListingUpdated")
        .withArgs(listingId, NEW_PRICE);

      const listing = await marketplace.getListing(listingId);
      expect(listing.price).to.equal(NEW_PRICE);
    });

    it("Should revert if caller is not the seller", async function () {
      await expect(
        marketplace.connect(buyer).updateListingPrice(listingId, NEW_PRICE)
      ).to.be.revertedWith("Only seller can update");
    });

    it("Should revert if new price is zero", async function () {
      await expect(
        marketplace.connect(seller).updateListingPrice(listingId, 0)
      ).to.be.revertedWith("Price must be greater than zero");
    });
  });

  describe("Admin Functions", function () {
    it("Should allow owner to update platform fee", async function () {
      const newFee = 300;
      await expect(marketplace.connect(owner).updatePlatformFee(newFee))
        .to.emit(marketplace, "PlatformFeeUpdated")
        .withArgs(newFee);

      expect(await marketplace.platformFee()).to.equal(newFee);
    });

    it("Should revert if non-owner tries to update fee", async function () {
      await expect(marketplace.connect(seller).updatePlatformFee(300)).to.be
        .reverted;
    });

    it("Should allow owner to update fee recipient", async function () {
      await expect(
        marketplace.connect(owner).updateFeeRecipient(seller.address)
      )
        .to.emit(marketplace, "FeeRecipientUpdated")
        .withArgs(seller.address);

      expect(await marketplace.feeRecipient()).to.equal(seller.address);
    });

    it("Should revert if updating to zero address", async function () {
      await expect(
        marketplace.connect(owner).updateFeeRecipient(ethers.ZeroAddress)
      ).to.be.revertedWith("Cannot be zero address");
    });
  });
});
