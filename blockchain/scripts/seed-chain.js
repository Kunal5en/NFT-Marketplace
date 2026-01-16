const hre = require("hardhat");

async function main() {
  console.log("🌱 Seeding blockchain with unique NFTs...\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log("👤 Using account:", deployer.address);

  const NFT_ADDRESS =
    process.env.NFT_ADDRESS || "0x0165878A594ca255338adfa4d48449f69242Eb8F";
  const MARKETPLACE_ADDRESS =
    process.env.MARKETPLACE_ADDRESS ||
    "0xa513E6E4b8f2a923D98304ec87F64353C4D5C853";

  const nft = await hre.ethers.getContractAt("MarketplaceNFT", NFT_ADDRESS);
  const marketplace = await hre.ethers.getContractAt(
    "NFTMarketplace",
    MARKETPLACE_ADDRESS,
  );

  const nftData = [
    {
      name: "Cosmic Nebula",
      image:
        "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=800",
      price: "0.25",
    },
    {
      name: "Digital Entropy",
      image:
        "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800",
      price: "0.18",
    },
    {
      name: "Neo-Tokyo Rain",
      image: "https://images.unsplash.com/photo-1542641728-6ca359b085f4?w=800",
      price: "0.32",
    },
    {
      name: "Quantum Paradox",
      image:
        "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800",
      price: "0.15",
    },
    {
      name: "Zen Algorithm",
      image: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=800",
      price: "0.40",
    },
    {
      name: "Liquid Chrome",
      image:
        "https://images.unsplash.com/photo-1614850523296-d8c1af93d400?w=800",
      price: "0.22",
    },
    {
      name: "Neural Blossom",
      image:
        "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800",
      price: "0.55",
    },
    {
      name: "Prism Void",
      image: "https://images.unsplash.com/photo-1550684847-75bdda21cc95?w=800",
      price: "0.19",
    },
    {
      name: "Cybernetic Oasis",
      image:
        "https://images.unsplash.com/photo-1618005198919-d3d4b5a92ead?w=800",
      price: "0.37",
    },
    {
      name: "Gravity Well",
      image:
        "https://images.unsplash.com/photo-1464802686167-b939a6910659?w=800",
      price: "0.28",
    },
    {
      name: "Data Stream #101",
      image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800",
      price: "0.45",
    },
    {
      name: "Ethereal Echo",
      image:
        "https://images.unsplash.com/photo-1614728263952-84ea206f0c39?w=800",
      price: "0.30",
    },
  ];

  for (const item of nftData) {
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
      250, // 2.5% royalty
    );
    const receipt = await mintTx.wait();

    // Get Token ID from event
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

  console.log("\n✨ Blockchain seeding complete!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
