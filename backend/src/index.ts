import { ethers } from "ethers";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { PrismaClient } from "@prisma/client";
import { startIndexer } from "./indexer";

dotenv.config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// ==================== Stats Endpoint ====================
app.get("/api/stats", async (req, res) => {
  try {
    const [totalArtists, totalNFTs, totalListings, totalCollections] =
      await Promise.all([
        prisma.artist.count(),
        prisma.nFT.count(),
        prisma.listing.count({ where: { active: true } }),
        prisma.collection.count(),
      ]);

    // Calculate total volume (sum of all listing prices)
    const listings = await prisma.listing.findMany({
      where: { active: true },
      select: { price: true },
    });

    const totalVolume = listings.reduce((sum, listing) => {
      return sum + parseFloat(ethers.formatEther(listing.price || "0"));
    }, 0);

    res.json({
      artists: totalArtists,
      nfts: totalNFTs,
      listings: totalListings,
      collections: totalCollections,
      totalVolume: totalVolume.toFixed(2),
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

// ==================== Artists Endpoint ====================
app.get("/api/artists", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;

    const artists = await prisma.artist.findMany({
      include: {
        _count: {
          select: {
            nftsCreated: true,
            listings: true,
          },
        },
      },
      orderBy: {
        nftsCreated: { _count: "desc" },
      },
      take: limit,
    });

    res.json(artists);
  } catch (error) {
    console.error("Error fetching artists:", error);
    res.status(500).json({ error: "Failed to fetch artists" });
  }
});

// ==================== Listings Endpoint ====================
app.get("/api/listings", async (req, res) => {
  try {
    const limit = req.query.limit
      ? parseInt(req.query.limit as string)
      : undefined;

    const listings = await prisma.listing.findMany({
      where: { active: true },
      include: {
        nft: {
          include: {
            creator: true,
            owner: true,
          },
        },
        seller: true,
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    // Format the response
    const formattedListings = listings.map((listing) => ({
      id: listing.id,
      tokenId: listing.tokenId,
      name: listing.nft.name,
      image: listing.nft.image,
      price: listing.price,
      seller: listing.seller,
      active: listing.active,
      createdAt: listing.createdAt,
      creator: listing.nft.creator.id,
      collectionId: listing.nft.collectionId,
    }));

    res.json(formattedListings);
  } catch (error) {
    console.error("Error fetching listings:", error);
    res.status(500).json({ error: "Failed to fetch listings" });
  }
});

// ==================== Collections Endpoint ====================
app.get("/api/collections", async (req, res) => {
  try {
    const collections = await prisma.collection.findMany({
      include: {
        _count: {
          select: { nfts: true },
        },
      },
      orderBy: {
        nfts: { _count: "desc" },
      },
    });

    res.json(collections);
  } catch (error) {
    console.error("Error fetching collections:", error);
    res.status(500).json({ error: "Failed to fetch collections" });
  }
});

// ==================== Single Artist Endpoint ====================
app.get("/api/artists/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const artist = await prisma.artist.findUnique({
      where: { id: id.toLowerCase() },
      include: {
        nftsCreated: {
          take: 100,
          orderBy: { createdAt: "desc" },
        },
        nftsOwned: {
          take: 100,
          orderBy: { updatedAt: "desc" },
          include: {
            collection: true,
            creator: true,
          },
        },
        activities: {
          take: 100,
          orderBy: { timestamp: "desc" },
          include: {
            nft: true,
          },
        },
        listings: {
          where: { active: true },
          include: {
            nft: {
              include: {
                creator: true,
              },
            },
          },
          take: 100,
          orderBy: { createdAt: "desc" },
        },
        _count: {
          select: {
            nftsCreated: true,
            nftsOwned: true,
            listings: true,
            activities: true,
          },
        },
      },
    });

    if (!artist) {
      return res.status(404).json({ error: "Artist not found" });
    }

    res.json(artist);
  } catch (error) {
    console.error("Error fetching artist:", error);
    res.status(500).json({ error: "Failed to fetch artist" });
  }
});

// ==================== Update Artist Profile ====================
app.post("/api/artists/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, bio, avatar } = req.body;

    const artist = await prisma.artist.upsert({
      where: { id: id.toLowerCase() },
      update: {
        name,
        bio,
        avatar,
      },
      create: {
        id: id.toLowerCase(),
        name,
        bio,
        avatar,
      },
    });

    res.json(artist);
  } catch (error) {
    console.error("Error updating artist:", error);
    res.status(500).json({ error: "Failed to update artist" });
  }
});

// ==================== Health Check ====================
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    service: "nft-marketplace-backend",
  });
});

// Start the server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 API endpoints:`);
  console.log(`   - GET /api/stats`);
  console.log(`   - GET /api/artists`);
  console.log(`   - GET /api/listings`);
  console.log(`   - GET /api/collections`);
  console.log(`   - GET /api/artists/:id`);
  console.log(`   - GET /health`);
  startIndexer();
});

export default app;
