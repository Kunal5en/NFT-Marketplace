"use client";

import { useState } from "react";
import { useArtist, Activity } from "@/hooks/useBackend";
import NFTCard from "@/components/nft/NFTCard";
import { useParams } from "next/navigation";
import { formatAddress } from "@/utils/web3";
import { ethers } from "ethers";

type TabType = "created" | "collected" | "activity";

export default function ArtistDetails() {
  const { id } = useParams();
  const { data: artist, isLoading } = useArtist(id as string);
  const [activeTab, setActiveTab] = useState<TabType>("created");

  if (isLoading) {
    return (
      <div className="pt-32 pb-20 min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-violet-500/20 border-t-violet-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!artist) {
    return (
      <div className="pt-32 pb-20 min-h-screen text-center">
        <h2 className="text-4xl font-bold mb-4">Artist not found</h2>
        <p className="text-gray-400">
          The artist address you are looking for does not exist in our database.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Profile Header */}
      <div className="h-64 md:h-80 bg-gradient-to-r from-violet-900/40 to-blue-900/40 relative">
        <div className="absolute inset-0 backdrop-blur-3xl"></div>
      </div>

      <div className="container-custom px-4 relative -mt-24 mb-20">
        <div className="flex flex-col md:flex-row gap-12 items-start">
          {/* Sidebar Info */}
          <div className="w-full md:w-80 space-y-8">
            <div className="glass-strong p-8 rounded-[2.5rem] text-center border border-white/5">
              <div className="w-32 h-32 rounded-3xl bg-gradient-to-br from-violet-600 to-pink-600 p-[3px] mx-auto mb-6 shadow-2xl">
                <div className="w-full h-full rounded-3xl bg-[#0a0118] flex items-center justify-center overflow-hidden">
                  {artist.avatar ? (
                    <img
                      src={artist.avatar}
                      alt={artist.name || ""}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-4xl font-bold">
                      {artist.id.slice(2, 4).toUpperCase()}
                    </span>
                  )}
                </div>
              </div>

              <h1 className="text-2xl font-bold mb-2">
                {artist.name || `Artist ${artist.id.slice(0, 6)}`}
              </h1>
              <p className="text-violet-400 font-medium mb-6">
                {formatAddress(artist.id)}
              </p>

              <div className="flex justify-center gap-4 mb-8">
                <button className="btn btn-primary !py-2 !px-6 text-sm">
                  Follow
                </button>
                <button className="btn glass !py-2 !px-4">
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
                      d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                    />
                  </svg>
                </button>
              </div>

              <p className="text-gray-400 text-sm leading-relaxed">
                {artist.bio ||
                  "A passionate digital artist exploring the boundaries of blockchain and creativity."}
              </p>
            </div>

            <div className="glass p-8 rounded-[2rem] space-y-6 border border-white/5">
              <div className="flex justify-between items-center">
                <span className="text-gray-500">NFTs Created</span>
                <span className="font-bold">
                  {artist._count?.nftsCreated || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">Collected</span>
                <span className="font-bold">
                  {artist._count?.nftsOwned || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">Active Listings</span>
                <span className="font-bold">
                  {artist._count?.listings || 0}
                </span>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-grow space-y-12">
            <div className="flex gap-8 border-b border-white/5">
              {[
                { id: "created", label: "Created" },
                { id: "collected", label: "Collected" },
                { id: "activity", label: "Activity" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as TabType)}
                  className={`pb-4 text-lg font-bold transition-all ${
                    activeTab === tab.id
                      ? "border-b-2 border-violet-500 text-white"
                      : "text-gray-500 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === "created" && (
              <div className="space-y-8">
                {artist.nftsCreated && artist.nftsCreated.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {artist.nftsCreated.map((nft) => {
                      const activeListing = artist.listings?.find(
                        (l) =>
                          l.tokenId === nft.tokenId &&
                          String(l.seller) === artist.id,
                      );
                      return (
                        <NFTCard
                          key={nft.id}
                          listing={{
                            id: nft.id,
                            tokenId: nft.tokenId,
                            name: nft.name,
                            image: nft.image,
                            price: activeListing ? activeListing.price : "0",
                            seller: artist.id,
                            active: !!activeListing,
                            createdAt: nft.createdAt,
                            creator: artist.id,
                            collectionId: nft.collectionId,
                          }}
                        />
                      );
                    })}
                  </div>
                ) : (
                  <div className="glass p-20 text-center rounded-[3rem] border border-white/5">
                    <h3 className="text-2xl font-bold mb-2">No NFTs found</h3>
                    <p className="text-gray-400">
                      This artist hasn't created any NFTs yet.
                    </p>
                  </div>
                )}
              </div>
            )}

            {activeTab === "collected" && (
              <div className="space-y-8">
                {(() => {
                  // Filter out NFTs that the artist created (they already show in Created tab)
                  const trulyCollected = artist.nftsOwned?.filter(
                    (nft) => nft.creatorId !== artist.id,
                  );

                  if (!trulyCollected || trulyCollected.length === 0) {
                    return (
                      <div className="glass p-20 text-center rounded-[3rem] border border-white/5">
                        <h3 className="text-2xl font-bold mb-2">
                          No collected NFTs
                        </h3>
                        <p className="text-gray-400">
                          This artist hasn't collected any NFTs from other
                          creators yet.
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                      {trulyCollected.map((nft) => {
                        const activeListing = artist.listings?.find(
                          (l) => l.tokenId === nft.tokenId,
                        );
                        return (
                          <NFTCard
                            key={nft.id}
                            listing={{
                              id: nft.id,
                              tokenId: nft.tokenId,
                              name: nft.name,
                              image: nft.image,
                              price: activeListing ? activeListing.price : "0",
                              seller: artist.id,
                              active: !!activeListing,
                              createdAt: nft.createdAt,
                              creator: nft.creatorId,
                              collectionId: nft.collectionId,
                            }}
                          />
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            )}

            {activeTab === "activity" && (
              <div className="space-y-6">
                {artist.activities && artist.activities.length > 0 ? (
                  <div className="glass rounded-[2rem] overflow-hidden border border-white/5">
                    <div className="divide-y divide-white/5">
                      {artist.activities.map((activity: Activity) => (
                        <div
                          key={activity.id}
                          className="p-6 hover:bg-white/5 transition-colors flex items-center gap-6"
                        >
                          <div
                            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                              activity.type === "MINT"
                                ? "bg-green-500/20 text-green-400"
                                : activity.type === "LIST"
                                  ? "bg-blue-500/20 text-blue-400"
                                  : activity.type === "SALE"
                                    ? "bg-violet-500/20 text-violet-400"
                                    : activity.type === "PURCHASE"
                                      ? "bg-pink-500/20 text-pink-400"
                                      : "bg-gray-500/20 text-gray-400"
                            }`}
                          >
                            <ActivityIcon type={activity.type} />
                          </div>

                          <div className="flex-grow">
                            <div className="flex justify-between items-start mb-1">
                              <h4 className="font-bold text-lg">
                                {activity.type === "MINT"
                                  ? "Minted New NFT"
                                  : activity.type === "LIST"
                                    ? "Added to Marketplace"
                                    : activity.type === "SALE"
                                      ? "Sold to Collector"
                                      : activity.type === "PURCHASE"
                                        ? "Purchased Item"
                                        : activity.type === "TRANSFER"
                                          ? "Transferred Out"
                                          : activity.type === "RECEIVE"
                                            ? "Received Item"
                                            : activity.type === "CANCEL"
                                              ? "Removed from Marketplace"
                                              : activity.type}
                              </h4>
                              {activity.price && (
                                <span className="font-bold text-violet-400">
                                  {ethers.formatEther(activity.price)} TIC
                                </span>
                              )}
                            </div>
                            <p className="text-gray-400 text-sm">
                              {activity.nft?.name ||
                                `NFT #${activity.nft?.tokenId}`}
                              {activity.toAddress &&
                                ` to ${formatAddress(activity.toAddress)}`}
                              {activity.fromAddress &&
                                ` from ${formatAddress(activity.fromAddress)}`}
                            </p>
                          </div>

                          <div className="text-right shrink-0">
                            <p className="text-gray-500 text-xs">
                              {new Date(
                                activity.timestamp,
                              ).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="glass p-20 text-center rounded-[3rem] border border-white/5">
                    <h3 className="text-2xl font-bold mb-2">
                      No activity recorded
                    </h3>
                    <p className="text-gray-400">
                      This artist has no recent on-chain activity.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ActivityIcon({ type }: { type: string }) {
  switch (type) {
    case "MINT":
      return (
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 4v16m8-8H4"
          />
        </svg>
      );
    case "LIST":
      return (
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
          />
        </svg>
      );
    case "SALE":
    case "PURCHASE":
      return (
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
          />
        </svg>
      );
    case "TRANSFER":
    case "RECEIVE":
      return (
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
          />
        </svg>
      );
    case "CANCEL":
      return (
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      );
    default:
      return (
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      );
  }
}
