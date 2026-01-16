"use client";

import { useState, useEffect } from "react";
import { useWeb3 } from "@/hooks/useWeb3";
import { useActiveListings } from "@/hooks/useNFTData";
import { useListings } from "@/hooks/useBackend";
import { ipfsToHttp, NFTMetadata } from "@/utils/ipfs";
import Link from "next/link";
import { ethers } from "ethers";

const NFT_ADDRESS = process.env.NEXT_PUBLIC_NFT_CONTRACT || "";
const { NFT_ABI } = require("@/utils/web3");

interface EnrichedListing {
  listingId: string;
  seller: string;
  tokenId: string;
  price: string;
  priceInEth: string;
  metadata: NFTMetadata | null;
  isLoading: boolean;
}

export default function Explore() {
  const { data: backendListings, isLoading: backendLoading } = useListings();
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("recent");

  // Filter and sort listings
  const displayListings = (backendListings || [])
    .filter((listing) => {
      if (!searchQuery) return true;
      const searchTerms = searchQuery.toLowerCase();
      return (
        listing.name?.toLowerCase().includes(searchTerms) ||
        listing.id?.toLowerCase().includes(searchTerms) ||
        (typeof listing.seller === "string"
          ? listing.seller.toLowerCase().includes(searchTerms)
          : listing.seller.name?.toLowerCase().includes(searchTerms))
      );
    })
    .sort((a, b) => {
      if (sortBy === "price-low") {
        return parseFloat(a.price) - parseFloat(b.price);
      } else if (sortBy === "price-high") {
        return parseFloat(b.price) - parseFloat(a.price);
      }
      return 0; // recent (default order)
    });

  const isLoading = backendLoading;

  return (
    <div className="pt-32 pb-20 min-h-screen">
      <div className="container-custom px-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-12">
          <div>
            <h1 className="text-4xl md:text-6xl font-black mb-4">
              Explore <span className="gradient-text">Marketplace</span>
            </h1>
            <p className="text-gray-400 text-lg">
              Discover unique digital assets from creators worldwide.
            </p>
          </div>

          <div className="w-full md:w-auto flex flex-col sm:flex-row gap-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Search by name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input w-full md:w-80 pl-12"
              />
              <svg
                className="absolute left-4 top-3.5 w-5 h-5 text-gray-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <select
              className="input w-full sm:w-48"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="recent">Recently Listed</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="card h-[400px] animate-pulse bg-white/5"
              />
            ))}
          </div>
        ) : displayListings.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {displayListings.map((listing) => (
              <Link
                href={`/nft/${listing.id}`}
                key={listing.id}
                className="card group hover-lift"
              >
                {/* NFT Image */}
                <div className="relative aspect-square rounded-2xl overflow-hidden bg-white/5 mb-4">
                  {listing.image ? (
                    <img
                      src={ipfsToHttp(listing.image)}
                      alt={listing.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <svg
                        className="w-16 h-16 text-gray-600"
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
                    </div>
                  )}
                  <div className="absolute top-3 right-3 glass px-3 py-1 rounded-lg">
                    <span className="text-xs font-bold">
                      #{listing.tokenId}
                    </span>
                  </div>
                </div>

                {/* NFT Info */}
                <div className="mb-4">
                  <h3 className="font-bold text-lg mb-1 truncate">
                    {listing.name || `NFT #${listing.tokenId}`}
                  </h3>
                  <p className="text-gray-500 text-sm line-clamp-2">
                    {typeof listing.seller === "string"
                      ? `Seller: ${listing.seller.slice(0, 6)}...`
                      : `Artist: ${listing.seller.name || listing.seller.id.slice(0, 6)}`}
                  </p>
                </div>

                {/* Price Section */}
                <div className="flex items-center justify-between pt-4 border-t border-white/10">
                  <div>
                    <p className="text-xs text-gray-500 uppercase mb-1">
                      Price
                    </p>
                    <p className="font-bold text-violet-400">
                      {ethers.formatEther(listing.price)} TIC
                    </p>
                  </div>
                  <div className="btn btn-primary text-sm py-2 px-4">View</div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="glass p-20 text-center rounded-[3rem]">
            <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-8">
              <svg
                className="w-12 h-12 text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9.172 9.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h3 className="text-3xl font-bold mb-4">No items found</h3>
            <p className="text-gray-400 text-lg max-w-md mx-auto mb-8">
              {searchQuery
                ? "We couldn't find any items matching your search criteria."
                : "No active listings available. Be the first to list an NFT!"}
            </p>
            <Link href="/create" className="btn btn-primary">
              Create NFT
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
