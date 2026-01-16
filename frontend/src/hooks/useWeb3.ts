"use client";

import { useState, useEffect, useCallback } from "react";
import { ethers } from "ethers";
import { NFT_ABI, MARKETPLACE_ABI } from "@/utils/web3";

const NFT_ADDRESS = process.env.NEXT_PUBLIC_NFT_CONTRACT || "";
const MARKETPLACE_ADDRESS = process.env.NEXT_PUBLIC_MARKETPLACE_CONTRACT || "";

export const useWeb3 = () => {
  const [account, setAccount] = useState<string | null>(null);
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);
  const [signer, setSigner] = useState<ethers.JsonRpcSigner | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const connectWallet = useCallback(async () => {
    if (typeof window === "undefined" || !window.ethereum) {
      setError("Please install MetaMask");
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const browserProvider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await browserProvider.send("eth_requestAccounts", []);
      const rpcSigner = await browserProvider.getSigner();

      setAccount(accounts[0]);
      setProvider(browserProvider);
      setSigner(rpcSigner);
    } catch (err: unknown) {
      setError((err as Error).message || "Failed to connect wallet");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const disconnectWallet = useCallback(() => {
    setAccount(null);
    setProvider(null);
    setSigner(null);
  }, []);

  useEffect(() => {
    const checkConnection = async () => {
      if (typeof window !== "undefined" && window.ethereum) {
        try {
          const browserProvider = new ethers.BrowserProvider(window.ethereum);
          const accounts = await browserProvider.send("eth_accounts", []);
          if (accounts.length > 0) {
            const rpcSigner = await browserProvider.getSigner();
            setAccount(accounts[0]);
            setProvider(browserProvider);
            setSigner(rpcSigner);
          }
        } catch (err) {
          console.error("Failed to check connection:", err);
        }
      }
    };

    checkConnection();

    if (typeof window !== "undefined" && window.ethereum) {
      window.ethereum.on("accountsChanged", (accounts: string[]) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
        } else {
          disconnectWallet();
        }
      });

      window.ethereum.on("chainChanged", () => {
        window.location.reload();
      });
    }

    return () => {
      if (typeof window !== "undefined" && window.ethereum) {
        window.ethereum.removeAllListeners();
      }
    };
  }, [disconnectWallet]);

  const mintNFT = async (
    uri: string,
    royaltyReceiver: string,
    royaltyFee: number,
  ) => {
    if (!signer) throw new Error("Wallet not connected");
    const contract = new ethers.Contract(NFT_ADDRESS, NFT_ABI, signer);
    const tx = await contract.mintNFT(
      account,
      uri,
      royaltyReceiver,
      royaltyFee,
    );
    return await tx.wait();
  };

  const listNFT = async (tokenId: string, price: string) => {
    if (!signer) throw new Error("Wallet not connected");

    // First approve marketplace
    const nftContract = new ethers.Contract(NFT_ADDRESS, NFT_ABI, signer);
    const approveTx = await nftContract.approve(MARKETPLACE_ADDRESS, tokenId);
    await approveTx.wait();

    // Then list
    const marketplaceContract = new ethers.Contract(
      MARKETPLACE_ADDRESS,
      MARKETPLACE_ABI,
      signer,
    );
    const tx = await marketplaceContract.listNFT(
      NFT_ADDRESS,
      tokenId,
      ethers.parseEther(price),
    );
    return await tx.wait();
  };

  const buyNFT = async (listingId: string, price: string) => {
    if (!signer) throw new Error("Wallet not connected");
    const contract = new ethers.Contract(
      MARKETPLACE_ADDRESS,
      MARKETPLACE_ABI,
      signer,
    );
    // Handle both ETH (e.g. "3.0") and Wei (e.g. "3000000000000000000") strings
    const value =
      price.includes(".") || price.length < 15
        ? ethers.parseEther(price)
        : BigInt(price);

    const tx = await contract.buyNFT(listingId, {
      value,
    });
    return await tx.wait();
  };

  const cancelListing = async (listingId: string) => {
    if (!signer) throw new Error("Wallet not connected");
    const contract = new ethers.Contract(
      MARKETPLACE_ADDRESS,
      MARKETPLACE_ABI,
      signer,
    );
    const tx = await contract.cancelListing(listingId);
    return await tx.wait();
  };

  const updateListingPrice = async (listingId: string, newPrice: string) => {
    if (!signer) throw new Error("Wallet not connected");
    const contract = new ethers.Contract(
      MARKETPLACE_ADDRESS,
      MARKETPLACE_ABI,
      signer,
    );
    const priceInWei = ethers.parseEther(newPrice);
    const tx = await contract.updateListingPrice(listingId, priceInWei);
    return await tx.wait();
  };

  return {
    account,
    connectWallet,
    disconnectWallet,
    mintNFT,
    listNFT,
    buyNFT,
    cancelListing,
    updateListingPrice,
    isLoading,
    error,
    signer,
    provider,
  };
};
