"use client";

import { useState } from "react";
import { ethers } from "ethers";
import { useWeb3 } from "@/hooks/useWeb3";
import { useArtist, useListings, updateArtist } from "@/hooks/useBackend";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";

type TabType = "owned" | "created" | "listings";

export default function Profile() {
  const { account, connectWallet, listNFT, cancelListing } = useWeb3();
  const {
    data: artist,
    isLoading: isArtistLoading,
    refetch: refetchArtist,
  } = useArtist(account || "");
  const {
    data: listings,
    isLoading: isListingsLoading,
    refetch: refetchListings,
  } = useListings();
  const [activeTab, setActiveTab] = useState<TabType>("owned");
  const [listingTokenId, setListingTokenId] = useState<string | null>(null);
  const [listingPrice, setListingPrice] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [isCanceling, setIsCanceling] = useState(false);
  const [editFormData, setEditFormData] = useState({
    name: "",
    bio: "",
    avatar: "",
  });
  const [isSaving, setIsSaving] = useState(false);
  const router = useRouter();

  const nfts = artist?.nftsOwned || [];
  const createdNfts = artist?.nftsCreated || [];
  const userListings = (listings || []).filter((l) => {
    const sellerId = typeof l.seller === "string" ? l.seller : l.seller.id;
    return sellerId.toLowerCase() === account?.toLowerCase();
  });

  const displayedNFTs =
    activeTab === "owned"
      ? nfts.filter(
          (nft) => !userListings.some((l) => l.tokenId === nft.tokenId),
        )
      : activeTab === "listings"
        ? userListings
        : createdNfts;

  const isLoading = isArtistLoading || isListingsLoading;

  const handleCreateListing = async (tokenId: string) => {
    if (!listingPrice) {
      toast.error("Please enter a price");
      return;
    }

    try {
      await toast.promise(listNFT(tokenId, listingPrice), {
        loading: "Creating listing...",
        success: "Listing created successfully!",
        error: (err) => `Failed to create listing: ${err.message}`,
      });

      setListingTokenId(null);
      setListingPrice("");
      refetchArtist();
      refetchListings();
    } catch (err: unknown) {
      console.error("Error creating listing:", err);
    }
  };

  const handleCancel = async (listingId: string) => {
    try {
      setIsCanceling(true);
      await toast.promise(cancelListing(listingId), {
        loading: "Canceling listing...",
        success: "Listing removed successfully!",
        error: (err) => `Failed to cancel: ${err.message}`,
      });
      refetchListings();
      refetchArtist();
    } catch (err: unknown) {
      console.error("Error canceling listing:", err);
    } finally {
      setIsCanceling(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!account) return;

    try {
      setIsSaving(true);
      await updateArtist(account, editFormData);
      toast.success("Profile updated successfully!");
      setIsEditing(false);
      window.location.reload();
    } catch (err: unknown) {
      toast.error("Failed to update profile");
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const startEditing = () => {
    if (artist) {
      setEditFormData({
        name: artist.name || "",
        bio: artist.bio || "",
        avatar: artist.avatar || "",
      });
    }
    setIsEditing(true);
  };

  if (!account) {
    return (
      <div className="pt-32 pb-20 min-h-screen flex items-center justify-center">
        <div className="glass-strong p-12 rounded-3xl text-center max-w-md">
          <div className="w-20 h-20 bg-violet-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg
              className="w-10 h-10 text-violet-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
          </div>
          <h2 className="text-2xl font-bold mb-4">Connect Your Wallet</h2>
          <p className="text-gray-400 mb-8">
            Connect your wallet to view your NFT collection
          </p>
          <button onClick={connectWallet} className="btn btn-primary w-full">
            Connect Wallet
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-20 min-h-screen">
      <div className="container-custom">
        {/* Profile Header */}
        <div className="glass-strong p-8 rounded-3xl mb-12">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="w-32 h-32 rounded-full bg-gradient-to-br from-violet-600 to-pink-600 p-1">
              <div className="w-full h-full rounded-full bg-[#0a0118] flex items-center justify-center">
                <span className="text-3xl font-bold">
                  {account.slice(2, 4).toUpperCase()}
                </span>
              </div>
            </div>
            <div className="flex-grow text-center md:text-left">
              <h1 className="text-3xl font-bold mb-2">
                {artist?.name || "My Profile"}
              </h1>
              <p className="text-gray-400 font-mono text-sm">{account}</p>
              <div className="flex flex-wrap gap-6 mt-6">
                <div>
                  <p className="text-gray-500 text-sm">Owned NFTs</p>
                  <p className="text-2xl font-bold gradient-text">
                    {nfts.length}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Created</p>
                  <p className="text-2xl font-bold gradient-text-secondary">
                    {createdNfts.length}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex gap-4">
              <button
                onClick={startEditing}
                className="btn glass !py-2 !px-6 text-sm"
              >
                Edit Profile
              </button>
              <Link href="/create" className="btn btn-primary">
                Create NFT
              </Link>
            </div>
          </div>
        </div>

        {/* Edit Profile Modal */}
        {isEditing && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div
              className="absolute inset-0 bg-[#060112]/80 backdrop-blur-sm"
              onClick={() => setIsEditing(false)}
            ></div>
            <div className="relative w-full max-w-lg glass-strong p-8 rounded-[2.5rem] border border-white/10 shadow-2xl">
              <h2 className="text-3xl font-black mb-8 gradient-text">
                Edit Profile
              </h2>
              <form onSubmit={handleUpdateProfile} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest pl-1">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={editFormData.name}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, name: e.target.value })
                    }
                    placeholder="Enter your name"
                    className="input w-full"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest pl-1">
                    Bio
                  </label>
                  <textarea
                    value={editFormData.bio}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, bio: e.target.value })
                    }
                    placeholder="Tell the world about yourself"
                    className="input w-full min-h-[100px] py-3"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest pl-1">
                    Avatar URL
                  </label>
                  <input
                    type="text"
                    value={editFormData.avatar}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        avatar: e.target.value,
                      })
                    }
                    placeholder="https://example.com/avatar.png"
                    className="input w-full"
                  />
                </div>
                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="btn glass flex-1"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="btn btn-primary flex-1"
                  >
                    {isSaving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setActiveTab("owned")}
            className={`px-6 py-3 rounded-xl font-bold transition-all ${
              activeTab === "owned"
                ? "bg-violet-600 text-white"
                : "glass text-gray-400 hover:text-white"
            }`}
          >
            Owned NFTs
          </button>
          <button
            onClick={() => setActiveTab("created")}
            className={`px-6 py-3 rounded-xl font-bold transition-all ${
              activeTab === "created"
                ? "bg-violet-600 text-white"
                : "glass text-gray-400 hover:text-white"
            }`}
          >
            Created
          </button>
          <button
            onClick={() => setActiveTab("listings")}
            className={`px-6 py-3 rounded-xl font-bold transition-all ${
              activeTab === "listings"
                ? "bg-violet-600 text-white"
                : "glass text-gray-400 hover:text-white"
            }`}
          >
            Listings
          </button>
        </div>

        {/* NFT Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="card h-[400px] animate-pulse bg-white/5"
              />
            ))}
          </div>
        ) : displayedNFTs.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {displayedNFTs.map((nft: any) => (
              <div key={nft.id || nft.tokenId} className="card group">
                {/* NFT Image */}
                <div className="relative aspect-square rounded-2xl overflow-hidden bg-white/5 mb-4">
                  <img
                    src={nft.image}
                    alt={nft.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                </div>

                {/* NFT Info */}
                <h3 className="font-bold text-lg mb-2 truncate">
                  {nft.name || `NFT #${nft.tokenId}`}
                </h3>
                <p className="text-gray-500 text-sm mb-4 line-clamp-2">
                  {activeTab === "listings"
                    ? `Listed for ${ethers.formatEther(nft.price)} TIC`
                    : "Premium Digital Asset"}
                </p>

                {/* Action Buttons */}
                {(() => {
                  const activeListing = userListings.find(
                    (l) => l.tokenId === nft.tokenId,
                  );

                  if (activeListing) {
                    return (
                      <button
                        onClick={() => handleCancel(activeListing.id)}
                        disabled={isCanceling}
                        className="btn btn-primary w-full text-sm"
                      >
                        {isCanceling ? "Processing..." : "Remove from Store"}
                      </button>
                    );
                  }

                  if (listingTokenId === nft.tokenId) {
                    return (
                      <div className="space-y-2">
                        <input
                          type="number"
                          step="0.001"
                          placeholder="Price in TIC"
                          value={listingPrice}
                          onChange={(e) => setListingPrice(e.target.value)}
                          className="input w-full text-sm"
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleCreateListing(nft.tokenId)}
                            className="btn btn-primary flex-1 text-sm py-2"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => {
                              setListingTokenId(null);
                              setListingPrice("");
                            }}
                            className="btn btn-outline flex-1 text-sm py-2"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <button
                      onClick={() => setListingTokenId(nft.tokenId)}
                      className="btn btn-outline w-full text-sm"
                    >
                      List for Sale
                    </button>
                  );
                })()}
              </div>
            ))}
          </div>
        ) : (
          <div className="glass p-12 text-center rounded-3xl">
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg
                className="w-10 h-10 text-gray-500"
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
            <h3 className="text-2xl font-bold mb-2">No NFTs found</h3>
            <p className="text-gray-400 mb-8">
              Start your collection by creating or purchasing NFTs
            </p>
            <Link href="/create" className="btn btn-primary">
              Create Your First NFT
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
