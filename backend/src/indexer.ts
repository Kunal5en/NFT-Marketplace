import { ethers } from "ethers";
import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const RPC_URL = process.env.RPC_URL || "http://127.0.0.1:8545";
const MARKETPLACE_ADDRESS = process.env.MARKETPLACE_ADDRESS;
const NFT_ADDRESS = process.env.NFT_ADDRESS;

const marketplaceAbi = [
  "event Listed(uint256 indexed listingId, address indexed seller, address indexed nftContract, uint256 tokenId, uint256 price)",
  "event Sale(uint256 indexed listingId, address indexed buyer, address indexed seller, address nftContract, uint256 tokenId, uint256 price, uint256 royaltyAmount, uint256 platformFeeAmount)",
  "event ListingCancelled(uint256 indexed listingId)",
  "function listings(uint256) view returns (address seller, address nftContract, uint256 tokenId, uint256 price, bool active)",
];

const nftAbi = [
  "event NFTMinted(address indexed minter, uint256 indexed tokenId, string tokenURI)",
  "event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)",
  "function tokenURI(uint256 tokenId) view returns (string)",
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function totalSupply() view returns (uint256)",
  "function ownerOf(uint256 tokenId) view returns (address)",
];

const IPFS_GATEWAY =
  process.env.IPFS_GATEWAY || "https://gateway.pinata.cloud/ipfs/";

async function parseMetadata(uri: string) {
  try {
    if (!uri) return null;

    if (uri.startsWith("data:application/json;base64,")) {
      const base64 = uri.split(",")[1];
      const json = Buffer.from(base64, "base64").toString();
      return JSON.parse(json);
    }
    if (uri.startsWith("{")) {
      return JSON.parse(uri);
    }

    // Handle IPFS URIs
    const url = uri.startsWith("ipfs://")
      ? uri.replace("ipfs://", IPFS_GATEWAY)
      : uri;

    if (url.startsWith("http")) {
      const resp = await fetch(url);
      if (resp.ok) {
        const metadata = await resp.json();
        if (metadata.image && metadata.image.startsWith("ipfs://")) {
          metadata.image = metadata.image.replace("ipfs://", IPFS_GATEWAY);
        }
        return metadata;
      }
    }
    return null;
  } catch (e) {
    console.warn(`Failed to parse metadata for ${uri}:`, e);
    return null;
  }
}

async function syncPastEvents(
  nftContract: ethers.Contract,
  marketplaceContract: ethers.Contract,
) {
  console.log("Catching up on historical events...");

  const collectionName = await nftContract.name();
  const collectionSymbol = await nftContract.symbol();
  const collection = await prisma.collection.upsert({
    where: { address: NFT_ADDRESS!.toLowerCase() },
    update: { name: collectionName, symbol: collectionSymbol },
    create: {
      address: NFT_ADDRESS!.toLowerCase(),
      name: collectionName,
      symbol: collectionSymbol,
    },
  });

  const totalSupply = await nftContract.totalSupply();
  console.log(`Checking ${totalSupply} NFTs on chain...`);

  for (let i = 0; i < Number(totalSupply); i++) {
    const owner = await nftContract.ownerOf(i);
    const uri = await nftContract.tokenURI(i);
    const metadata = await parseMetadata(uri);

    await prisma.artist.upsert({
      where: { id: owner.toLowerCase() },
      update: {},
      create: { id: owner.toLowerCase() },
    });

    await prisma.nFT.upsert({
      where: {
        tokenId_collectionId: {
          tokenId: i.toString(),
          collectionId: collection.id,
        },
      },
      update: {
        ownerId: owner.toLowerCase(),
        tokenURI: uri,
        name: metadata?.name || `NFT #${i}`,
        image: metadata?.image || "",
      },
      create: {
        tokenId: i.toString(),
        tokenURI: uri,
        name: metadata?.name || `NFT #${i}`,
        image: metadata?.image || "",
        collectionId: collection.id,
        creatorId: owner.toLowerCase(),
        ownerId: owner.toLowerCase(),
      },
    });
  }

  // Also sync current active listings
  const filter = marketplaceContract.filters.Listed();
  const logs = await marketplaceContract.queryFilter(filter, 0); // Start from genesis for local dev
  console.log(`Checking ${logs.length} recent listings...`);

  for (const log of logs) {
    const {
      listingId,
      seller,
      nftContract: addr,
      tokenId,
      price,
    } = (log as any).args;
    const l = await marketplaceContract.listings(listingId);
    if (l.active) {
      const nft = await prisma.nFT.findFirst({
        where: {
          tokenId: tokenId.toString(),
          collection: { address: addr.toLowerCase() },
        },
      });

      if (nft) {
        await prisma.listing.upsert({
          where: { id: listingId.toString() },
          update: { active: true, price: price.toString() },
          create: {
            id: listingId.toString(),
            tokenId: tokenId.toString(),
            nftId: nft.id,
            sellerId: seller.toLowerCase(),
            price: price.toString(),
            active: true,
          },
        });
      }
    }
  }

  console.log("✓ Historical sync complete");
}

export async function startIndexer() {
  console.log("Starting indexer...");

  // Check if contract addresses are configured
  if (!MARKETPLACE_ADDRESS || !NFT_ADDRESS) {
    console.warn(
      "⚠️  Contract addresses not configured. Indexer will not start.",
    );
    console.warn("   Set MARKETPLACE_ADDRESS and NFT_ADDRESS in backend/.env");
    console.warn("   The API will still work with existing database data.");
    return;
  }

  try {
    const provider = new ethers.JsonRpcProvider(RPC_URL);

    // Test connection
    try {
      await provider.getNetwork();
      console.log("✓ Connected to blockchain network");
    } catch (error) {
      console.warn("⚠️  Cannot connect to blockchain node at", RPC_URL);
      console.warn("   Make sure the blockchain node is running.");
      console.warn("   The API will still work with existing database data.");
      return;
    }

    const marketplaceContract = new ethers.Contract(
      MARKETPLACE_ADDRESS,
      marketplaceAbi,
      provider,
    );
    const nftContract = new ethers.Contract(NFT_ADDRESS, nftAbi, provider);

    await syncPastEvents(nftContract, marketplaceContract);

    // Try to fetch collection info - if this fails, contracts aren't deployed
    try {
      const collectionName = await nftContract.name();
      const collectionSymbol = await nftContract.symbol();

      await prisma.collection.upsert({
        where: { address: NFT_ADDRESS.toLowerCase() },
        update: {},
        create: {
          address: NFT_ADDRESS.toLowerCase(),
          name: collectionName,
          symbol: collectionSymbol,
        },
      });

      console.log(
        `✓ Collection found: ${collectionName} (${collectionSymbol})`,
      );
    } catch (error) {
      console.warn("⚠️  Contract not found or not deployed at", NFT_ADDRESS);
      console.warn("   Deploy your contracts first using: npm run deploy");
      console.warn("   The API will still work with existing database data.");
      return;
    }

    // Listen for Mint events
    nftContract.on("NFTMinted", async (minter, tokenId, tokenURI, event) => {
      console.log(`New NFT Minted: ${tokenId} by ${minter}`);

      try {
        await prisma.artist.upsert({
          where: { id: minter.toLowerCase() },
          update: {},
          create: { id: minter.toLowerCase() },
        });

        const collection = await prisma.collection.findUnique({
          where: { address: NFT_ADDRESS.toLowerCase() },
        });

        if (!collection) return;

        const metadata = await parseMetadata(tokenURI);

        const nft = await prisma.nFT.upsert({
          where: {
            tokenId_collectionId: {
              tokenId: tokenId.toString(),
              collectionId: collection.id,
            },
          },
          update: {
            ownerId: minter.toLowerCase(),
            tokenURI: tokenURI,
            name: metadata?.name || `NFT #${tokenId}`,
            image: metadata?.image || "",
          },
          create: {
            tokenId: tokenId.toString(),
            tokenURI,
            name: metadata?.name || `NFT #${tokenId}`,
            image: metadata?.image || "", // Use metadata image
            collectionId: collection.id,
            creatorId: minter.toLowerCase(),
            ownerId: minter.toLowerCase(),
          },
        });

        // Log Mint Activity
        await prisma.activity.create({
          data: {
            type: "MINT",
            artistId: minter.toLowerCase(),
            nftId: nft.id,
            timestamp: new Date(),
          },
        });
      } catch (error) {
        console.error("Error in NFTMinted listener:", error);
      }
    });

    // Listen for Transfer events
    nftContract.on("Transfer", async (from, to, tokenId, event) => {
      console.log(`Transfer: ${tokenId} from ${from} to ${to}`);

      try {
        // Skip minting transfers as they are handled by NFTMinted
        if (from === ethers.ZeroAddress) return;

        await prisma.artist.upsert({
          where: { id: to.toLowerCase() },
          update: {},
          create: { id: to.toLowerCase() },
        });

        const collection = await prisma.collection.findUnique({
          where: { address: NFT_ADDRESS },
        });

        if (!collection) return;

        const nft = await prisma.nFT.update({
          where: {
            tokenId_collectionId: {
              tokenId: tokenId.toString(),
              collectionId: collection.id,
            },
          },
          data: {
            ownerId: to.toLowerCase(),
          },
        });

        // Log Transfer Activity
        await prisma.activity.create({
          data: {
            type: "TRANSFER",
            artistId: from.toLowerCase(),
            fromAddress: from.toLowerCase(),
            toAddress: to.toLowerCase(),
            nftId: nft.id,
            timestamp: new Date(),
          },
        });

        // Also log for the recipient
        await prisma.activity.create({
          data: {
            type: "RECEIVE",
            artistId: to.toLowerCase(),
            fromAddress: from.toLowerCase(),
            toAddress: to.toLowerCase(),
            nftId: nft.id,
            timestamp: new Date(),
          },
        });
      } catch (error) {
        console.error("Error in Transfer listener:", error);
      }
    });

    // Listen for Listed events
    marketplaceContract.on(
      "Listed",
      async (listingId, seller, nftContractAddr, tokenId, price, event) => {
        console.log(
          `New Listing: ${listingId} for token ${tokenId} at ${price}`,
        );

        const collection = await prisma.collection.findUnique({
          where: { address: nftContractAddr.toLowerCase() },
        });
        const nft = await prisma.nFT.findUnique({
          where: {
            tokenId_collectionId: {
              tokenId: tokenId.toString(),
              collectionId: collection!.id,
            },
          },
        });

        if (nft) {
          await prisma.listing.upsert({
            where: { id: listingId.toString() },
            update: {
              active: true,
              price: price.toString(),
              tokenId: tokenId.toString(),
            },
            create: {
              id: listingId.toString(),
              tokenId: tokenId.toString(),
              nftId: nft.id,
              sellerId: seller.toLowerCase(),
              price: price.toString(),
              active: true,
            },
          });

          // Log List Activity
          await prisma.activity.create({
            data: {
              type: "LIST",
              artistId: seller.toLowerCase(),
              nftId: nft.id,
              price: price.toString(),
              timestamp: new Date(),
            },
          });
        }
      },
    );

    // Listen for Sale events
    marketplaceContract.on(
      "Sale",
      async (
        listingId,
        buyer,
        seller,
        nftContractAddr,
        tokenId,
        price,
        royalty,
        fee,
        event,
      ) => {
        console.log(`Sale: Listing ${listingId} bought by ${buyer}`);

        const listing = await prisma.listing.update({
          where: { id: listingId.toString() },
          data: { active: false },
          include: { nft: true },
        });

        // Log Sale Activities
        // For Seller
        await prisma.activity.create({
          data: {
            type: "SALE",
            artistId: seller.toLowerCase(),
            toAddress: buyer.toLowerCase(),
            nftId: listing.nftId,
            price: price.toString(),
            timestamp: new Date(),
          },
        });

        // For Buyer
        await prisma.activity.create({
          data: {
            type: "PURCHASE",
            artistId: buyer.toLowerCase(),
            fromAddress: seller.toLowerCase(),
            nftId: listing.nftId,
            price: price.toString(),
            timestamp: new Date(),
          },
        });

        // Update stats
        await prisma.marketplaceStats.upsert({
          where: { id: 1 },
          update: {
            totalSales: { increment: 1 },
            totalVolume: {
              // Note: This is an approximation in the code
              set: "0",
            },
          },
          create: {
            totalSales: 1,
            totalVolume: price.toString(),
          },
        });
      },
    );

    // Listen for Cancel events
    marketplaceContract.on("ListingCancelled", async (listingId, event) => {
      console.log(`Listing Cancelled: ${listingId}`);
      const listing = await prisma.listing.update({
        where: { id: listingId.toString() },
        data: { active: false },
      });

      // Log Cancel Activity
      await prisma.activity.create({
        data: {
          type: "CANCEL",
          artistId: listing.sellerId,
          nftId: listing.nftId,
          timestamp: new Date(),
        },
      });
    });

    console.log("✓ Indexer started successfully - listening for events");
  } catch (error) {
    console.error(
      "❌ Indexer error:",
      error instanceof Error ? error.message : error,
    );
    console.warn("   The API will still work with existing database data.");
  }
}
