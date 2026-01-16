"use client";

import { useCollections } from "@/hooks/useBackend";
import Link from "next/link";

export default function Collections() {
  const { data: collections, isLoading } = useCollections();

  return (
    <div className="pt-32 pb-20 min-h-screen">
      <div className="container-custom px-4">
        <div className="mb-16">
          <h1 className="text-4xl md:text-6xl font-black mb-4">
            Browse <span className="gradient-text">Collections</span>
          </h1>
          <p className="text-gray-400 text-lg">
            Explore curated collections of unique digital assets.
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card h-80 animate-pulse bg-white/5"></div>
            ))}
          </div>
        ) : collections && collections.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {collections.map((collection: any) => (
              <Link
                href={`/collections/${collection.address}`}
                key={collection.id}
                className="group relative card overflow-hidden p-0 hover-lift"
              >
                {/* Banner */}
                <div className="h-40 overflow-hidden">
                  <img
                    src={
                      collection.banner ||
                      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop"
                    }
                    alt={collection.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                </div>

                {/* Content */}
                <div className="p-8 pt-0 relative">
                  {/* Avatar */}
                  <div className="absolute -top-10 left-8">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-600 to-pink-600 p-[2px] shadow-xl">
                      <div className="w-full h-full rounded-2xl bg-[#0a0118] flex items-center justify-center overflow-hidden">
                        <img
                          src={
                            collection.image ||
                            "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?q=80&w=1000&auto=format&fit=crop"
                          }
                          alt={collection.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-14">
                    <h3 className="text-2xl font-bold mb-2 group-hover:text-violet-400 transition-colors">
                      {collection.name}
                    </h3>
                    <p className="text-gray-500 text-sm mb-6 line-clamp-2">
                      {collection.description ||
                        "A unique collection of digital assets on the blockchain."}
                    </p>

                    <div className="flex justify-between items-center pt-6 border-t border-white/5">
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wider">
                          Items
                        </p>
                        <p className="font-bold">
                          {collection._count?.nfts || 0}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wider">
                          Floor Price
                        </p>
                        <p className="font-bold text-violet-400">0.05 TIC</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wider">
                          Volume
                        </p>
                        <p className="font-bold">12.4 TIC</p>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="glass p-20 text-center rounded-[3rem]">
            <h3 className="text-3xl font-bold mb-4">No collections found</h3>
            <p className="text-gray-400 text-lg">
              Check back later for new collections!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
