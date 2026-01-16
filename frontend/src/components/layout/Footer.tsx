import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-[#05010d] border-t border-white/5 pt-20 pb-10">
      <div className="container-custom px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Brand Column */}
          <div className="space-y-6">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-xl">N</span>
              </div>
              <span className="text-2xl font-bold tracking-tight">
                NFT<span className="gradient-text">Market</span>
              </span>
            </Link>
            <p className="text-gray-400 leading-relaxed">
              The world's first and largest digital marketplace for crypto
              collectibles and non-fungible tokens (NFTs). Buy, sell, and
              discover exclusive digital items.
            </p>
            <div className="flex gap-4">
              {["twitter", "discord", "instagram", "github"].map((social) => (
                <a
                  key={social}
                  href="#"
                  className="w-10 h-10 rounded-full glass flex items-center justify-center hover:bg-violet-600 transition-colors"
                >
                  <span className="sr-only">{social}</span>
                  <div className="w-5 h-5 bg-gray-400 rounded-sm" />{" "}
                  {/* Placeholder for icons */}
                </a>
              ))}
            </div>
          </div>

          {/* Marketplace */}
          <div>
            <h4 className="text-lg font-bold mb-6">Marketplace</h4>
            <ul className="space-y-4">
              {[
                "All NFTs",
                "Art",
                "Collectibles",
                "Domain Names",
                "Music",
                "Photography",
              ].map((item) => (
                <li key={item}>
                  <Link
                    href="#"
                    className="text-gray-400 hover:text-violet-400 transition-colors"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-lg font-bold mb-6">Resources</h4>
            <ul className="space-y-4">
              {[
                "Help Center",
                "Platform Status",
                "Partners",
                "Taxes",
                "Blog",
                "Docs",
              ].map((item) => (
                <li key={item}>
                  <Link
                    href="#"
                    className="text-gray-400 hover:text-violet-400 transition-colors"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-lg font-bold mb-6">Stay in the loop</h4>
            <p className="text-gray-400 mb-6">
              Join our mailing list to stay in the loop with our newest feature
              releases, NFT drops, and tips and tricks for navigating the
              marketplace.
            </p>
            <form className="flex gap-2">
              <input
                type="email"
                placeholder="Your email"
                className="glass px-4 py-2 rounded-xl flex-grow focus:outline-none focus:ring-2 focus:ring-violet-500/50"
              />
              <button className="btn btn-primary !px-4">Join</button>
            </form>
          </div>
        </div>

        <div className="pt-8 border-t border-white/5 flex flex-col md:row justify-between items-center gap-4">
          <p className="text-gray-500 text-sm">
            © 2026 NFTMarket. All rights reserved.
          </p>
          <div className="flex gap-8 text-sm text-gray-500">
            <Link href="#" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="#" className="hover:text-white transition-colors">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
