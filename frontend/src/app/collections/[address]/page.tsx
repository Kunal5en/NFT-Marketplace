"use client";

import { useListings, useCollections } from "@/hooks/useBackend";
import NFTCard from "@/components/nft/NFTCard";
import { useParams } from "next/navigation";

export default function CollectionDetails() {
  const { address } = useParams();
  const { data: listings, isLoading: listingsLoading } = useListings();
  const { data: collections, isLoading: collectionsLoading } = useCollections();

  const collection = collections?.find(
    (c: any) => c.address.toLowerCase() === (address as string).toLowerCase()
  );

  const collectionListings = listings?.filter(
    (l) => l.active && l.collectionId === collection?.id
  );

  const isLoading = listingsLoading || collectionsLoading;

  return (
    <div className="min-h-screen">
      {/* Banner */}
      <div className="h-64 md:h-96 bg-[#05010d] relative overflow-hidden">
        <img
          src={
            collection?.banner ||
            "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop"
          }
          alt="Collection Banner"
          className="w-full h-full object-cover opacity-50 blur-sm scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0118] to-transparent"></div>
      </div>

      <div className="container-custom px-4 relative -mt-32 mb-20">
        <div className="flex flex-col items-center text-center mb-16">
          <div className="w-32 h-32 md:w-40 md:h-40 rounded-[2.5rem] bg-gradient-to-br from-violet-600 to-pink-600 p-[3px] mb-8 shadow-2xl">
            <div className="w-full h-full rounded-[2.5rem] bg-[#0a0118] flex items-center justify-center overflow-hidden">
              <img
                src={
                  collection?.image ||
                  "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?q=80&w=1000&auto=format&fit=crop"
                }
                alt="Collection Logo"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <h1 className="text-4xl md:text-6xl font-black mb-4">
            {collection?.name || "Collection"}{" "}
            <span className="gradient-text">{collection?.symbol}</span>
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl mb-10">
            {collection?.description ||
              "A unique set of digital assets exploring the intersection of art and technology."}
          </p>

          <div className="flex flex-wrap justify-center gap-8 glass p-8 rounded-[2rem]">
            <div className="text-center">
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
                Items
              </p>
              <p className="text-2xl font-bold">
                {collectionListings?.length || 0}
              </p>
            </div>
            <div className="w-[1px] h-12 bg-white/10 hidden sm:block"></div>
            <div className="text-center">
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
                Owners
              </p>
              <p className="text-2xl font-bold">
                {new Set(collectionListings?.map((l) => l.seller)).size || 0}
              </p>
            </div>
            <div className="w-[1px] h-12 bg-white/10 hidden sm:block"></div>
            <div className="text-center">
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
                Floor Price
              </p>
              <p className="text-2xl font-bold text-violet-400">0.05 TIC</p>
            </div>
            <div className="w-[1px] h-12 bg-white/10 hidden sm:block"></div>
            <div className="text-center">
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
                Volume Traded
              </p>
              <p className="text-2xl font-bold">12.4 TIC</p>
            </div>
          </div>
        </div>

        {/* Listings Grid */}
        <div className="space-y-12">
          <div className="flex justify-between items-center border-b border-white/5 pb-6">
            <h2 className="text-2xl font-bold">Items</h2>
            <div className="flex gap-4">
              <select className="input !py-2 !px-4 text-sm w-40">
                <option>Recently Listed</option>
                <option>Price: Low to High</option>
              </select>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  className="card h-[400px] animate-pulse bg-white/5"
                ></div>
              ))}
            </div>
          ) : collectionListings && collectionListings.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {collectionListings.map((listing) => (
                <NFTCard key={listing.id} listing={listing} />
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
                    d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                  />
                </svg>
              </div>
              <h3 className="text-3xl font-bold mb-4">No items found</h3>
              <p className="text-gray-400 text-lg max-w-md mx-auto">
                This collection doesn't have any active listings at the moment.
                Check back later!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
