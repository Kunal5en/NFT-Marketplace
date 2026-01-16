"use client";

import Hero from "@/components/layout/Hero";
import NFTCard from "@/components/nft/NFTCard";
import { useListings, useArtists } from "@/hooks/useBackend";
import Link from "next/link";

export default function Home() {
  const { data: listings, isLoading: listingsLoading } = useListings(8);
  const { data: artists, isLoading: artistsLoading } = useArtists(6);

  return (
    <div className="min-h-screen">
      <Hero />

      {/* Featured Listings Section */}
      <section className="section bg-[#0a0118]">
        <div className="container-custom">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-4xl md:text-5xl font-bold mb-4">
                Featured <span className="gradient-text">Listings</span>
              </h2>
              <p className="text-gray-400">
                Explore the most popular NFTs currently available on the market.
              </p>
            </div>
            <Link href="/explore" className="btn btn-outline hidden md:block">
              View All
            </Link>
          </div>

          {listingsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  className="card h-[400px] animate-pulse bg-white/5"
                ></div>
              ))}
            </div>
          ) : listings && listings.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {listings.map((listing) => (
                <NFTCard key={listing.id} listing={listing} />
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
              <h3 className="text-2xl font-bold mb-2">No listings found</h3>
              <p className="text-gray-400 mb-8">
                Be the first to list an NFT on our marketplace!
              </p>
              <Link href="/create" className="btn btn-primary">
                Create NFT
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Top Artists Section */}
      <section className="section bg-[#05010d]">
        <div className="container-custom">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Top <span className="gradient-text-secondary">Artists</span>
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Meet the creative minds behind the most successful NFT collections
              on our platform.
            </p>
          </div>

          {artistsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="card h-24 animate-pulse bg-white/5"
                ></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {artists?.map((artist, index) => (
                <Link
                  href={`/artists/${artist.id}`}
                  key={artist.id}
                  className="card flex items-center gap-6 hover-lift"
                >
                  <div className="text-2xl font-bold text-gray-700 w-8">
                    {index + 1}
                  </div>
                  <div className="relative">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-pink-600 p-[2px]">
                      <div className="w-full h-full rounded-2xl bg-[#0a0118] flex items-center justify-center overflow-hidden">
                        {artist.avatar ? (
                          <img
                            src={artist.avatar}
                            alt={artist.name || ""}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-xl font-bold">
                            {artist.id.slice(2, 4).toUpperCase()}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-blue-500 rounded-full border-2 border-[#0a0118] flex items-center justify-center">
                      <svg
                        className="w-3 h-3 text-white"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" />
                      </svg>
                    </div>
                  </div>
                  <div className="flex-grow">
                    <h4 className="font-bold text-lg">
                      {artist.name || `Artist ${artist.id.slice(0, 6)}`}
                    </h4>
                    <p className="text-gray-500 text-sm">
                      {artist._count?.nftsCreated || 0} NFTs Created
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500 uppercase">
                      Total Sales
                    </p>
                    <p className="font-bold text-violet-400">
                      {(Math.random() * 100).toFixed(1)} TIC
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="section relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-violet-900/20 to-blue-900/20 z-0"></div>
        <div className="container-custom relative z-10">
          <div className="glass-strong p-12 md:p-20 rounded-[3rem] text-center max-w-5xl mx-auto">
            <h2 className="text-4xl md:text-6xl font-black mb-8">
              Ready to start your <br />
              <span className="gradient-text">NFT Journey?</span>
            </h2>
            <p className="text-xl text-gray-400 mb-12 max-w-2xl mx-auto">
              Join thousands of creators and collectors who are already part of
              the future of digital art.
            </p>
            <div className="flex flex-wrap justify-center gap-6">
              <Link href="/create" className="btn btn-primary text-lg px-12">
                Create Your NFT
              </Link>
              <Link href="/explore" className="btn btn-outline text-lg px-12">
                Discover More
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
