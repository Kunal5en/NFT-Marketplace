import { ethers } from "ethers";

export const NFT_ABI = [
  "function mintNFT(address to, string memory uri, address royaltyReceiver, uint96 royaltyFeeNumerator) public returns (uint256)",
  "function tokenURI(uint256 tokenId) public view returns (string memory)",
  "function ownerOf(uint256 tokenId) public view returns (address)",
  "function approve(address to, uint256 tokenId) public",
  "function getApproved(uint256 tokenId) public view returns (address)",
  "function isApprovedForAll(address owner, address operator) public view returns (bool)",
  "function setApprovalForAll(address operator, bool approved) public",
  "function totalSupply() public view returns (uint256)",
];

export const MARKETPLACE_ABI = [
  "function listNFT(address nftContract, uint256 tokenId, uint256 price) external returns (uint256)",
  "function buyNFT(uint256 listingId) external payable",
  "function cancelListing(uint256 listingId) external",
  "function updateListingPrice(uint256 listingId, uint256 newPrice) external",
  "function listings(uint256) public view returns (address seller, address nftContract, uint256 tokenId, uint256 price, bool active)",
  "function totalListings() public view returns (uint256)",
];

export const formatAddress = (address: string) => {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

export const formatPrice = (priceInWei: string) => {
  try {
    if (!priceInWei || isNaN(Number(priceInWei))) return "0";
    return ethers.formatEther(priceInWei);
  } catch (err) {
    console.error("Error formatting price:", err);
    return "0";
  }
};

export const parsePrice = (priceInEth: string) => {
  return ethers.parseEther(priceInEth);
};
