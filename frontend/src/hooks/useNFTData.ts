"use client";

import { useState, useEffect, useCallback } from "react";
import { ethers } from "ethers";
import { NFT_ABI, MARKETPLACE_ABI } from "@/utils/web3";
import { fetchMetadataFromIPFS, NFTMetadata } from "@/utils/ipfs";

const NFT_ADDRESS = process.env.NEXT_PUBLIC_NFT_CONTRACT || "";
const MARKETPLACE_ADDRESS = process.env.NEXT_PUBLIC_MARKETPLACE_CONTRACT || "";
const RPC_URL = process.env.NEXT_PUBLIC_RPC_URL || "http://localhost:8545";

const getDefaultProvider = () => new ethers.JsonRpcProvider(RPC_URL);

export interface NFTWithMetadata {
  tokenId: string;
  owner: string;
  tokenURI: string;
  metadata: NFTMetadata | null;
  isLoading: boolean;
}

export interface MarketplaceListing {
  listingId: string;
  seller: string;
  nftContract: string;
  tokenId: string;
  price: string;
  priceInEth: string;
  active: boolean;
}

/**
 * Hook to fetch NFT metadata from IPFS
 */
export function useNFTMetadata(tokenURI: string) {
  const [metadata, setMetadata] = useState<NFTMetadata | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchMetadata() {
      if (!tokenURI) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);
        const data = await fetchMetadataFromIPFS(tokenURI);
        setMetadata(data);
      } catch (err: unknown) {
        setError((err as Error).message);
      } finally {
        setIsLoading(false);
      }
    }

    fetchMetadata();
  }, [tokenURI]);

  return { metadata, isLoading, error };
}

/**
 * Hook to get all NFTs owned by a specific address
 */
export function useUserNFTs(
  address: string | null,
  provider: ethers.BrowserProvider | null,
) {
  const [nfts, setNfts] = useState<NFTWithMetadata[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchNFTs = useCallback(async () => {
    if (!address || !provider) {
      setNfts([]);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const nftContract = new ethers.Contract(NFT_ADDRESS, NFT_ABI, provider);
      const totalSupply = await nftContract.totalSupply();

      const ownedNFTs: NFTWithMetadata[] = [];

      // Check each token to see if the address owns it
      for (let i = 0; i < Number(totalSupply); i++) {
        try {
          const owner = await nftContract.ownerOf(i);
          if (owner.toLowerCase() === address.toLowerCase()) {
            const tokenURI = await nftContract.tokenURI(i);
            ownedNFTs.push({
              tokenId: i.toString(),
              owner,
              tokenURI,
              metadata: null,
              isLoading: true,
            });

            // Fetch metadata asynchronously
            fetchMetadataFromIPFS(tokenURI).then((metadata) => {
              setNfts((prev) =>
                prev.map((nft) =>
                  nft.tokenId === i.toString()
                    ? { ...nft, metadata, isLoading: false }
                    : nft,
                ),
              );
            });
          }
        } catch (err) {
          // Token might not exist or error fetching
          console.error(`Error fetching token ${i}:`, err);
        }
      }

      setNfts(ownedNFTs);
    } catch (err: unknown) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  }, [address, provider]);

  useEffect(() => {
    fetchNFTs();
  }, [fetchNFTs]);

  return { nfts, isLoading, error, refetch: fetchNFTs };
}

/**
 * Hook to get all active marketplace listings
 */
export function useActiveListings(provider: ethers.BrowserProvider | null) {
  const [listings, setListings] = useState<MarketplaceListing[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchListings = useCallback(async () => {
    const activeProvider = provider || getDefaultProvider();

    try {
      setIsLoading(true);
      setError(null);

      const marketplaceContract = new ethers.Contract(
        MARKETPLACE_ADDRESS,
        MARKETPLACE_ABI,
        activeProvider,
      );

      const totalListings = await marketplaceContract.totalListings();
      const activeListings: MarketplaceListing[] = [];

      for (let i = 0; i < Number(totalListings); i++) {
        try {
          const listing = await marketplaceContract.listings(i);

          if (listing.active) {
            activeListings.push({
              listingId: i.toString(),
              seller: listing.seller,
              nftContract: listing.nftContract,
              tokenId: listing.tokenId.toString(),
              price: listing.price.toString(),
              priceInEth: ethers.formatEther(listing.price),
              active: listing.active,
            });
          }
        } catch (err) {
          console.error(`Error fetching listing ${i}:`, err);
        }
      }

      setListings(activeListings);
    } catch (err: unknown) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  }, [provider]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  return { listings, isLoading, error, refetch: fetchListings };
}

/**
 * Hook to get details of a specific listing with NFT metadata
 */
export function useListingDetails(
  listingId: string | null,
  provider: ethers.BrowserProvider | null,
) {
  const [listing, setListing] = useState<MarketplaceListing | null>(null);
  const [nftData, setNftData] = useState<NFTWithMetadata | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchListingDetails = useCallback(async () => {
    if (!listingId) {
      setListing(null);
      setNftData(null);
      return;
    }

    const activeProvider = provider || getDefaultProvider();

    try {
      setIsLoading(true);
      setError(null);

      const marketplaceContract = new ethers.Contract(
        MARKETPLACE_ADDRESS,
        MARKETPLACE_ABI,
        activeProvider,
      );

      const listingData = await marketplaceContract.listings(listingId);

      const listingInfo: MarketplaceListing = {
        listingId,
        seller: listingData.seller,
        nftContract: listingData.nftContract,
        tokenId: listingData.tokenId.toString(),
        price: listingData.price.toString(),
        priceInEth: ethers.formatEther(listingData.price),
        active: listingData.active,
      };

      setListing(listingInfo);

      // Fetch NFT data
      const nftContract = new ethers.Contract(
        listingData.nftContract,
        NFT_ABI,
        activeProvider,
      );

      const tokenURI = await nftContract.tokenURI(listingData.tokenId);
      const owner = await nftContract.ownerOf(listingData.tokenId);

      const nft: NFTWithMetadata = {
        tokenId: listingData.tokenId.toString(),
        owner,
        tokenURI,
        metadata: null,
        isLoading: true,
      };

      setNftData(nft);

      // Fetch metadata
      const metadata = await fetchMetadataFromIPFS(tokenURI);
      setNftData((prev) =>
        prev ? { ...prev, metadata, isLoading: false } : null,
      );
    } catch (err: unknown) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  }, [listingId, provider]);

  useEffect(() => {
    fetchListingDetails();
  }, [fetchListingDetails]);

  return { listing, nftData, isLoading, error, refetch: fetchListingDetails };
}

/**
 * Hook to get NFT approval status
 */
export function useNFTApproval(
  tokenId: string | null,
  address: string | null,
  provider: ethers.BrowserProvider | null,
) {
  const [isApproved, setIsApproved] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const checkApproval = useCallback(async () => {
    if (!tokenId || !address || !provider) {
      setIsApproved(false);
      return;
    }

    try {
      setIsLoading(true);
      const nftContract = new ethers.Contract(NFT_ADDRESS, NFT_ABI, provider);

      // Check if marketplace is approved for all tokens
      const approvedForAll = await nftContract.isApprovedForAll(
        address,
        MARKETPLACE_ADDRESS,
      );

      if (approvedForAll) {
        setIsApproved(true);
        return;
      }

      // Check if marketplace is approved for this specific token
      const approvedAddress = await nftContract.getApproved(tokenId);
      setIsApproved(
        approvedAddress.toLowerCase() === MARKETPLACE_ADDRESS.toLowerCase(),
      );
    } catch (err) {
      console.error("Error checking approval:", err);
      setIsApproved(false);
    } finally {
      setIsLoading(false);
    }
  }, [tokenId, address, provider]);

  useEffect(() => {
    checkApproval();
  }, [checkApproval]);

  return { isApproved, isLoading, refetch: checkApproval };
}
