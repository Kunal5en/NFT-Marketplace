"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { useWeb3 } from "@/hooks/useWeb3";
import { formatAddress } from "@/utils/web3";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { account, connectWallet, disconnectWallet } = useWeb3();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Explore", href: "/explore" },
    { name: "Collections", href: "/collections" },
    { name: "Artists", href: "/artists" },
    { name: "Create", href: "/create" },
    { name: "My Collection", href: "/profile" },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? "glass-strong py-3 shadow-lg" : "bg-transparent py-5"
      }`}
    >
      <div className="container-custom flex items-center justify-between px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center shadow-lg group-hover:shadow-violet-500/50 transition-all duration-300">
            <span className="text-white font-bold text-xl">N</span>
          </div>
          <span className="text-2xl font-bold tracking-tight hidden sm:block">
            NFT<span className="gradient-text">Market</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className={`text-sm font-medium transition-colors hover:text-violet-400 ${
                pathname === link.href ? "text-violet-500" : "text-gray-300"
              }`}
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Search & Wallet */}
        <div className="hidden md:flex items-center gap-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Search items..."
              className="glass px-4 py-2 rounded-full text-sm w-64 focus:w-80 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
            />
            <svg
              className="absolute right-3 top-2.5 w-4 h-4 text-gray-400"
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
          {account ? (
            <div className="flex items-center gap-3">
              <div className="text-right hidden lg:block">
                <p className="text-xs text-gray-500">Connected</p>
                <p className="text-sm font-bold">{formatAddress(account)}</p>
              </div>
              <button
                onClick={disconnectWallet}
                className="w-10 h-10 rounded-full bg-gradient-to-r from-violet-600 to-blue-600 p-[2px]"
              >
                <div className="w-full h-full rounded-full bg-[#0a0118] flex items-center justify-center overflow-hidden">
                  <div className="w-6 h-6 bg-violet-500 rounded-full blur-[2px] opacity-50"></div>
                </div>
              </button>
            </div>
          ) : (
            <button
              onClick={connectWallet}
              className="btn btn-primary !py-2 !px-5 text-sm"
            >
              Connect Wallet
            </button>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden p-2 text-gray-300"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            {isMobileMenuOpen ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l18 18"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16m-7 6h7"
              />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden glass-strong absolute top-full left-0 right-0 p-4 animate-fade-in border-t border-white/10">
          <div className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-lg font-medium py-2 border-b border-white/5"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {link.name}
              </Link>
            ))}
            <div className="pt-2">
              <button className="btn btn-primary w-full">Connect Wallet</button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
