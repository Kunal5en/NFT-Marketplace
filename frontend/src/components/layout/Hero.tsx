"use client";

import { useStats } from "@/hooks/useBackend";
import Link from "next/link";

export default function Hero() {
  const { data: stats, isLoading } = useStats();

  return (
    <section className="relative pt-32 pb-20 overflow-hidden animated-bg">
      <div className="container-custom px-4 relative z-10">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          {/* Text Content */}
          <div className="flex-1 text-center lg:text-left animate-slide-in-left">
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-black mb-8 leading-tight">
              Discover & Collect <br />
              <span className="gradient-text">Extraordinary</span> NFTs
            </h1>
            <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              The world's premier marketplace for high-quality digital
              collectibles and non-fungible tokens. Join the revolution of
              digital ownership.
            </p>

            <div className="flex flex-wrap justify-center lg:justify-start gap-6 mb-16">
              <Link href="/explore" className="btn btn-primary text-lg px-10">
                Explore Now
              </Link>
              <Link href="/create" className="btn btn-outline text-lg px-10">
                Create NFT
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-8 max-w-md mx-auto lg:mx-0">
              <div>
                <div className="text-3xl font-bold mb-1">
                  {isLoading ? "..." : `${stats?.totalVolume || 0} TIC`}
                </div>
                <div className="text-gray-500 text-sm uppercase tracking-wider">
                  Volume
                </div>
              </div>
              <div>
                <div className="text-3xl font-bold mb-1">
                  {isLoading ? "..." : stats?.nfts || 0}
                </div>
                <div className="text-gray-500 text-sm uppercase tracking-wider">
                  NFTs
                </div>
              </div>
              <div>
                <div className="text-3xl font-bold mb-1">
                  {isLoading ? "..." : stats?.artists || 0}
                </div>
                <div className="text-gray-500 text-sm uppercase tracking-wider">
                  Artists
                </div>
              </div>
            </div>
          </div>

          {/* Featured NFT Card */}
          <div className="flex-1 w-full max-w-xl animate-slide-in-right">
            <div className="relative group">
              {/* Glow Background */}
              <div className="absolute -inset-1 bg-gradient-to-r from-violet-600 to-pink-600 rounded-3xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>

              <div className="relative glass-strong rounded-3xl overflow-hidden shadow-2xl">
                <div className="aspect-square overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop"
                    alt="Featured NFT"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                </div>
                <div className="p-8">
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h3 className="text-2xl font-bold mb-1">
                        Cosmic Symphony #01
                      </h3>
                      <p className="text-violet-400 font-medium">
                        @abstract_master
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-gray-500 text-sm mb-1">Current Bid</p>
                      <p className="text-xl font-bold">4.50 TIC</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <button className="btn btn-primary flex-grow">
                      Place a Bid
                    </button>
                    <button className="btn glass !bg-white/5 hover:!bg-white/10 px-4">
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
                          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>

              {/* Floating Elements */}
              <div className="absolute -top-6 -right-6 glass p-4 rounded-2xl shadow-xl animate-float hidden sm:block">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                    <svg
                      className="w-6 h-6 text-green-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Highest Bid</p>
                    <p className="font-bold">5.2 TIC</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
        <svg
          className="w-6 h-6 text-gray-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 14l-7 7m0 0l-7-7m7 7V3"
          />
        </svg>
      </div>
    </section>
  );
}
