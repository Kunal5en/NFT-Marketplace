const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying NFT Marketplace Contracts...\n");

  // Get deployer account
  const [deployer] = await hre.ethers.getSigners();
  console.log("📝 Deploying with account:", deployer.address);
  console.log(
    "💰 Account balance:",
    hre.ethers.formatEther(
      await hre.ethers.provider.getBalance(deployer.address)
    ),
    "ETH\n"
  );

  // Deploy MarketplaceNFT
  console.log("📦 Deploying MarketplaceNFT contract...");
  const MarketplaceNFT = await hre.ethers.getContractFactory("MarketplaceNFT");
  const nftContract = await MarketplaceNFT.deploy();
  await nftContract.waitForDeployment();
  console.log("✅ MarketplaceNFT deployed to:", await nftContract.getAddress());

  // Deploy NFTMarketplace with 2.5% platform fee
  const PLATFORM_FEE = 250; // 2.5% in basis points
  const feeRecipient = deployer.address; // Use deployer as fee recipient for now

  console.log("\n📦 Deploying NFTMarketplace contract...");
  console.log("   Platform Fee:", PLATFORM_FEE / 100, "%");
  console.log("   Fee Recipient:", feeRecipient);

  const NFTMarketplace = await hre.ethers.getContractFactory("NFTMarketplace");
  const marketplace = await NFTMarketplace.deploy(PLATFORM_FEE, feeRecipient);
  await marketplace.waitForDeployment();
  console.log("✅ NFTMarketplace deployed to:", await marketplace.getAddress());

  // Summary
  console.log("\n" + "=".repeat(60));
  console.log("📋 DEPLOYMENT SUMMARY");
  console.log("=".repeat(60));
  console.log("Network:", hre.network.name);
  console.log("MarketplaceNFT:", await nftContract.getAddress());
  console.log("NFTMarketplace:", await marketplace.getAddress());
  console.log("Platform Fee:", PLATFORM_FEE / 100, "%");
  console.log("Fee Recipient:", feeRecipient);
  console.log("=".repeat(60) + "\n");

  // Verification instructions
  if (hre.network.name !== "hardhat" && hre.network.name !== "localhost") {
    console.log("📝 To verify contracts on Etherscan, run:");
    console.log(
      `npx hardhat verify --network ${
        hre.network.name
      } ${await nftContract.getAddress()}`
    );
    console.log(
      `npx hardhat verify --network ${
        hre.network.name
      } ${await marketplace.getAddress()} ${PLATFORM_FEE} ${feeRecipient}`
    );
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:");
    console.error(error);
    process.exit(1);
  });
