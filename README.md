# Elite NFT Marketplace

A **premium, production-ready NFT marketplace** featuring a Next.js frontend, an event-driven Node.js indexer, and Solidity smart contracts. This platform is built with a "Blockchain as the Source of Truth" philosophy—every piece of data is fetched directly from the chain and IPFS.

---

## � One-Command Setup (Docker)

The entire stack (Blockchain, Backend, Frontend) is fully dockerized.

1. **Clone the repository:**

   ```bash
   git clone https://github.com/Kunal5en/NFT-Marketplace.git
   cd NFT-Marketplace
   ```

2. **Configure Environment:**
   - Copy `backend/.env.example` to `backend/.env`
   - Copy `frontend/.env.example` to `frontend/.env.local`

3. **Launch the platform:**
   ```bash
   docker-compose up --build
   ```

---

## ⭐ Key Features

### 🔗 Blockchain Core

- **On-Chain Sovereignty**: Complete minting, listing, and trading lifecycle managed by Solidity contracts.
- **Smart Indexing**: A custom Node.js indexer monitors blockchain events in real-time, handling historical synchronization automatically on startup.
- **Automatic Royalties**: Full support for EIP-2981 royalty standards (automated distribution during sales).

### 📦 IPFS & Decentralized Storage

- **Decentralized Assets**: Images and metadata are stored on IPFS via Pinata.
- **Dedicated Gateway**: Pre-configured support for dedicated IPFS gateways to ensure high-performance image rendering.

### 🎨 Premium UI/UX

- **Modern Aesthetics**: Built with Next.js 15 and Tailwind CSS, featuring glassmorphism, smooth animations, and a sleek dark mode.
- **Real-Time Feedback**: Instant transaction notifications via React Hot Toast and optimistic UI updates.

---

## 🏗️ System Architecture

- **`/blockchain`**: Hardhat environment with `MarketplaceNFT.sol` (ERC721) and `NFTMarketplace.sol` (Trading Logic).
- **`/backend`**: Node.js & Express API with a Prisma ORM. Includes the **Event Indexer** that syncs chain data to a local SQLite/PostgreSQL database for fast querying.
- **`/frontend`**: Next.js 15 Application utilizing Ethers.js v6 for wallet interactions and `useBackend` hooks for high-performance data fetching.

---

## 🔄 Core Workflows

### 1. Minting & Metadata

Upload Image to IPFS → Create JSON Metadata on IPFS → Call `mintNFT` on-chain → Indexer picks up `NFTMinted` event → NFT appears in Profile.

### 2. Marketplace Listing

Approve Marketplace Contract → Call `listNFT` with price → Indexer detects `Listed` event → NFT appears in Explore page.

### 3. Secure Purchase

Buyer sends funds → Contract verifies status → Distributes Platform Fee, Creator Royalty, and Seller Proceeds → Transfers NFT → Indexer updates ownership.

---

## 🛠 Tech Stack

| Component      | Technology                                        |
| :------------- | :------------------------------------------------ |
| **Blockchain** | Solidity, Hardhat, Ethers.js v6                   |
| **Frontend**   | Next.js 15 (App Router), Tailwind CSS, TypeScript |
| **Backend**    | Node.js, Express, Prisma ORM, Ethers.js           |
| **Storage**    | IPFS (Pinata)                                     |
| **Database**   | SQLite (Development) / PostgreSQL (Production)    |

---

## � Local Development (Manual)

If you prefer to run services individually without Docker:

### A. Blockchain

```bash
cd blockchain
npm install
npx hardhat node
# In a new terminal:
npx hardhat run scripts/deploy.js --network localhost
```

### B. Backend

```bash
cd backend
npm install
npx prisma migrate dev
npm run dev
```

### C. Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## 🤝 Contributing & Support

This project is a reference implementation for high-end NFT marketplaces.
Built with 💜 by **Elite Dev Team**.
