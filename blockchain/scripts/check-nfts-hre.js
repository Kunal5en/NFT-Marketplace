const hre = require("hardhat");

async function main() {
  const nftAddress = "0x0165878A594ca255338adfa4d48449f69242Eb8F";
  const nft = await hre.ethers.getContractAt("MarketplaceNFT", nftAddress);

  const supply = await nft.totalSupply();
  console.log("Total Supply:", supply.toString());

  for (let i = 0; i < Number(supply); i++) {
    try {
      const owner = await nft.ownerOf(i);
      const uri = await nft.tokenURI(i);
      console.log(`Token ${i}: Owner=${owner}, URI=${uri.slice(0, 50)}...`);
    } catch (e) {
      console.log(`Token ${i}: Error fetching details`);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
