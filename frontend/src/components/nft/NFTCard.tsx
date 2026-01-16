"use client";

import { Listing } from "@/hooks/useBackend";
import { useWeb3 } from "@/hooks/useWeb3";
import { useState } from "react";
import Link from "next/link";
import { formatAddress, formatPrice } from "@/utils/web3";

interface NFTCardProps {
  listing: Listing;
}

import toast from "react-hot-toast";

export default function NFTCard({ listing }: NFTCardProps) {
  const { buyNFT, account, connectWallet } = useWeb3();
  const [isBuying, setIsBuying] = useState(false);
  // Determine rarity based on tokenId for visual variety
  const getRarity = (id: string) => {
    const num = parseInt(id) || 0;
    if (num % 10 === 0)
      return {
        label: "Legendary",
        class: "rarity-legendary",
        color: "#eab308",
      };
    if (num % 5 === 0)
      return { label: "Epic", class: "rarity-epic", color: "#a855f7" };
    if (num % 3 === 0)
      return { label: "Rare", class: "rarity-rare", color: "#3b82f6" };
    return { label: "Common", class: "rarity-common", color: "#9ca3af" };
  };

  const rarity = getRarity(listing.tokenId);

  const handleBuy = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!account) {
      await connectWallet();
      return;
    }

    try {
      setIsBuying(true);
      const buyPromise = buyNFT(listing.id, listing.price);

      await toast.promise(buyPromise, {
        loading: "Processing purchase...",
        success: "NFT purchased successfully!",
        error: (err) => `Purchase failed: ${err.message}`,
      });

      window.location.reload();
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsBuying(false);
    }
  };

  return (
    <div className="group relative">
      {/* Rarity Glow */}
      <div
        className={`absolute -inset-0.5 rounded-2xl blur opacity-0 group-hover:opacity-30 transition duration-500`}
        style={{ backgroundColor: rarity.color }}
      ></div>

      <div className="relative card overflow-hidden flex flex-col h-full">
        {/* Image Container */}
        <div className="relative aspect-square overflow-hidden rounded-xl mb-4">
          <img
            src={
              listing.image ||
              "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop"
            }
            alt={listing.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />

          {/* Rarity Badge */}
          <div className="absolute top-3 right-3">
            <span
              className={`badge ${rarity.class} glass !bg-black/40 backdrop-blur-md border-white/10`}
            >
              {rarity.label}
            </span>
          </div>

          {/* Hover Overlay */}
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-4">
            {listing.active && (
              <button
                onClick={handleBuy}
                disabled={isBuying}
                className="btn btn-primary !py-2 !px-4 text-sm"
              >
                {isBuying ? "Processing..." : "Buy Now"}
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="flex-grow">
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-bold text-lg truncate group-hover:text-violet-400 transition-colors">
              {listing.name}
            </h3>
            <span className="text-xs text-gray-500">#{listing.tokenId}</span>
          </div>

          <Link
            href={`/artists/${listing.creator}`}
            className="flex items-center gap-2 mb-4 hover:text-violet-400 transition-colors"
          >
            <div className="w-6 h-6 rounded-full bg-gradient-to-r from-violet-500 to-blue-500 p-[1px]">
              <div className="w-full h-full rounded-full bg-[#0a0118] flex items-center justify-center text-[10px] font-bold">
                {listing.creator.slice(2, 4).toUpperCase()}
              </div>
            </div>
            <span className="text-sm text-gray-400 truncate">
              {listing.creator.slice(0, 6)}...{listing.creator.slice(-4)}
            </span>
          </Link>
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-white/5 flex justify-between items-center">
          <div>
            <p className="text-[10px] text-gray-500 uppercase tracking-wider">
              Price
            </p>
            <p className="font-bold text-violet-400">
              {listing.active
                ? `${formatPrice(listing.price)} TIC`
                : "Not Listed"}
            </p>
          </div>
          <button className="p-2 rounded-lg hover:bg-white/5 transition-colors text-gray-400 hover:text-pink-500">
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
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
