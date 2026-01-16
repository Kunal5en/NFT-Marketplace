"use client";

import { use } from "react";
import { useWeb3 } from "@/hooks/useWeb3";
import { useListingDetails } from "@/hooks/useNFTData";
import { ipfsToHttp } from "@/utils/ipfs";
import { formatAddress } from "@/utils/web3";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useState } from "react";

export default function NFTDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const listingId = resolvedParams.id;
  const { account, provider, buyNFT, cancelListing, connectWallet } = useWeb3();
  const { listing, nftData, isLoading, refetch } = useListingDetails(
    listingId,
    provider
  );
  const router = useRouter();
  const [isBuying, setIsBuying] = useState(false);
  const [isCanceling, setIsCanceling] = useState(false);

  const handleBuy = async () => {
    if (!account) {
      await connectWallet();
      return;
    }

    if (!listing) return;

    try {
      setIsBuying(true);
      await toast.promise(buyNFT(listing.listingId, listing.priceInEth), {
        loading: "Processing purchase...",
        success: "NFT purchased successfully!",
        error: (err) => `Purchase failed: ${err.message}`,
      });

      setTimeout(() => router.push("/profile"), 2000);
    } catch (err: any) {
      console.error("Error buying NFT:", err);
    } finally {
      setIsBuying(false);
    }
  };

  const handleCancelListing = async () => {
    if (!listing) return;

    try {
      setIsCanceling(true);
      await toast.promise(cancelListing(listing.listingId), {
        loading: "Canceling listing...",
        success: "Listing canceled successfully!",
        error: (err) => `Failed to cancel: ${err.message}`,
      });

      setTimeout(() => router.push("/profile"), 2000);
    } catch (err: any) {
      console.error("Error canceling listing:", err);
    } finally {
      setIsCanceling(false);
    }
  };

  if (isLoading) {
    return (
      <div className="pt-32 pb-20 min-h-screen flex items-center justify-center">
        <div className="glass-strong p-12 rounded-3xl">
          <div className="w-16 h-16 border-4 border-violet-500/30 border-t-violet-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading NFT details...</p>
        </div>
      </div>
    );
  }

  if (!listing || !nftData) {
    return (
      <div className="pt-32 pb-20 min-h-screen flex items-center justify-center">
        <div className="glass-strong p-12 rounded-3xl text-center">
          <h2 className="text-2xl font-bold mb-4">NFT Not Found</h2>
          <p className="text-gray-400 mb-8">
            This NFT listing does not exist or has been removed.
          </p>
          <Link href="/explore" className="btn btn-primary">
            Back to Marketplace
          </Link>
        </div>
      </div>
    );
  }

  const isOwner = account?.toLowerCase() === listing.seller.toLowerCase();

  return (
    <div className="pt-32 pb-20 min-h-screen">
      <div className="container-custom">
        <Link
          href="/explore"
          className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back to Marketplace
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Image Section */}
          <div className="glass-strong p-6 rounded-3xl">
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-white/5">
              {nftData.metadata?.image ? (
                <img
                  src={ipfsToHttp(nftData.metadata.image)}
                  alt={nftData.metadata.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  {nftData.isLoading ? (
                    <div className="w-16 h-16 border-4 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
                  ) : (
                    <svg
                      className="w-32 h-32 text-gray-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Details Section */}
          <div>
            <div className="glass-strong p-8 rounded-3xl mb-6">
              <h1 className="text-4xl font-black mb-4">
                {nftData.metadata?.name || `NFT #${nftData.tokenId}`}
              </h1>
              <p className="text-gray-400 text-lg mb-6">
                {nftData.metadata?.description || "No description available"}
              </p>

              {/* Owner Info */}
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="glass p-4 rounded-xl">
                  <p className="text-gray-500 text-sm mb-2">Owner</p>
                  <Link
                    href={`/artists/${nftData.owner}`}
                    className="font-mono text-violet-400 hover:text-violet-300 transition-colors"
                  >
                    {formatAddress(nftData.owner)}
                  </Link>
                </div>
                <div className="glass p-4 rounded-xl">
                  <p className="text-gray-500 text-sm mb-2">Token ID</p>
                  <p className="font-bold">#{nftData.tokenId}</p>
                </div>
              </div>

              {/* Listing Details */}
              {listing.active && (
                <div className="glass-strong p-6 rounded-2xl mb-6">
                  <p className="text-gray-500 text-sm uppercase mb-2">
                    Current Price
                  </p>
                  <p className="text-4xl font-black gradient-text mb-2">
                    {parseFloat(listing.priceInEth).toFixed(4)} ETH
                  </p>
                  <p className="text-gray-500 text-sm">
                    Listed by {formatAddress(listing.seller)}
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              {listing.active ? (
                <div className="space-y-4">
                  {isOwner ? (
                    <button
                      onClick={handleCancelListing}
                      disabled={isCanceling}
                      className="btn btn-outline w-full text-lg py-4"
                    >
                      {isCanceling ? (
                        <div className="flex items-center justify-center gap-3">
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Canceling...
                        </div>
                      ) : (
                        "Cancel Listing"
                      )}
                    </button>
                  ) : (
                    <button
                      onClick={handleBuy}
                      disabled={isBuying}
                      className="btn btn-primary w-full text-lg py-4"
                    >
                      {isBuying ? (
                        <div className="flex items-center justify-center gap-3">
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Processing...
                        </div>
                      ) : account ? (
                        "Buy Now"
                      ) : (
                        "Connect Wallet to Buy"
                      )}
                    </button>
                  )}
                </div>
              ) : (
                <div className="glass p-6 rounded-2xl text-center">
                  <p className="text-gray-400">
                    This NFT is not listed for sale
                  </p>
                </div>
              )}
            </div>

            {/* Attributes */}
            {nftData.metadata?.attributes &&
              nftData.metadata.attributes.length > 0 && (
                <div className="glass-strong p-8 rounded-3xl">
                  <h3 className="text-2xl font-bold mb-6">Attributes</h3>
                  <div className="grid grid-cols-2 gap-4">
                    {nftData.metadata.attributes.map((attr, index) => (
                      <div key={index} className="glass p-4 rounded-xl">
                        <p className="text-gray-500 text-sm mb-1">
                          {attr.trait_type}
                        </p>
                        <p className="font-bold">{attr.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
          </div>
        </div>
      </div>
    </div>
  );
}
