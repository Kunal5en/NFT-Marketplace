"use client";

import { useArtists } from "@/hooks/useBackend";
import Link from "next/link";
import { formatAddress } from "@/utils/web3";

export default function Artists() {
  const { data: artists, isLoading } = useArtists(20);

  return (
    <div className="pt-32 pb-20 min-h-screen">
      <div className="container-custom px-4">
        <div className="mb-16">
          <h1 className="text-4xl md:text-6xl font-black mb-4">
            Top <span className="gradient-text">Artists</span>
          </h1>
          <p className="text-gray-400 text-lg">
            The most successful creators in our marketplace.
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="card h-64 animate-pulse bg-white/5"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {artists?.map((artist, index) => (
              <Link
                href={`/artists/${artist.id}`}
                key={artist.id}
                className="card text-center hover-lift group"
              >
                <div className="relative mb-6">
                  <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-violet-600 to-pink-600 p-[2px] mx-auto shadow-xl group-hover:shadow-violet-600/30 transition-all duration-300">
                    <div className="w-full h-full rounded-3xl bg-[#0a0118] flex items-center justify-center overflow-hidden">
                      {artist.avatar ? (
                        <img
                          src={artist.avatar}
                          alt={artist.name || ""}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-2xl font-bold">
                          {artist.id.slice(2, 4).toUpperCase()}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 glass rounded-full flex items-center justify-center text-xs font-bold">
                    #{index + 1}
                  </div>
                </div>

                <h3 className="text-xl font-bold mb-1 group-hover:text-violet-400 transition-colors">
                  {artist.name || `Artist ${artist.id.slice(0, 6)}`}
                </h3>
                <p className="text-violet-400 text-sm font-medium mb-6">
                  {formatAddress(artist.id)}
                </p>

                <div className="pt-6 border-t border-white/5 flex justify-around">
                  <div>
                    <p className="text-[10px] text-gray-500 uppercase tracking-wider">
                      Created
                    </p>
                    <p className="font-bold">
                      {artist._count?.nftsCreated || 0}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-500 uppercase tracking-wider">
                      Sales
                    </p>
                    <p className="font-bold text-violet-400">
                      {(Math.random() * 50).toFixed(1)} TIC
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
