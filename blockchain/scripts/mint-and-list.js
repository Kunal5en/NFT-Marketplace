const hre = require("hardhat");

async function main() {
  console.log("🎨 Starting manual minting and listing demo...\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log("👤 Using account:", deployer.address);

  const NFT_ADDRESS = "0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9";
  const MARKETPLACE_ADDRESS = "0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9";

  const nft = await hre.ethers.getContractAt("MarketplaceNFT", NFT_ADDRESS);
  const marketplace = await hre.ethers.getContractAt(
    "NFTMarketplace",
    MARKETPLACE_ADDRESS,
  );

  const nftsToMint = [
    {
      name: "Neon Samurai #42",
      image:
        "https://images.unsplash.com/photo-1578632738981-4330ce9b50ff?q=80&w=1000&auto=format&fit=crop",
      price: "1.5",
    },
    {
      name: "Galactic Voyager",
      image:
        "https://images.unsplash.com/photo-1614728263952-84ea256f9679?q=80&w=1000&auto=format&fit=crop",
      price: "2.2",
    },
    {
      name: "Ethereal Essence",
      image:
        "https://images.unsplash.com/photo-1633167606207-d840b5070fc2?q=80&w=1000&auto=format&fit=crop",
      price: "0.75",
    },
  ];

  for (const item of nftsToMint) {
    console.log(`\n💎 Minting: ${item.name}...`);

    const tokenURI = JSON.stringify({
      name: item.name,
      description: "A premium digital asset from the Elite collection.",
      image: item.image,
    });

    const mintTx = await nft.mintNFT(
      deployer.address,
      tokenURI,
      deployer.address,
      250,
    );
    const receipt = await mintTx.wait();

    const transferEvent = receipt.logs
      .map((log) => {
        try {
          return nft.interface.parseLog(log);
        } catch (e) {
          return null;
        }
      })
      .find((parsed) => parsed && parsed.name === "Transfer");

    const tokenId = transferEvent.args.tokenId;
    console.log(`✅ Minted Token ID: ${tokenId}`);

    console.log(`📦 Listing ${item.name} for ${item.price} ETH...`);

    const approveTx = await nft.approve(MARKETPLACE_ADDRESS, tokenId);
    await approveTx.wait();

    const priceInWei = hre.ethers.parseEther(item.price);
    const listTx = await marketplace.listNFT(NFT_ADDRESS, tokenId, priceInWei);
    await listTx.wait();

    console.log(`🚀 Successfully listed ${item.name}!`);
  }

  console.log("\n✨ Manual minting and listing complete!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
