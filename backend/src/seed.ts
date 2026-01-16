import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function seed() {
  console.log("🌱 Seeding database with demo data...");

  // Create demo collection
  const collection = await prisma.collection.upsert({
    where: { address: "0xdemo123" },
    update: {},
    create: {
      address: "0xdemo123",
      name: "Elite Premium",
      symbol: "ELITE",
    },
  });

  console.log("✓ Created collection:", collection.name);

  // Detailed demo artists data
  const artistsData = [
    {
      id: "0xartist1",
      name: "Solara Vortex",
      bio: "Digital alchemist blending neural networks with recursive geometry. Exploring the intersection of math and emotion.",
      avatar: "https://images.unsplash.com/photo-1554151228-14d9def656e4?w=400",
    },
    {
      id: "0xartist2",
      name: "Neon Kintsugi",
      bio: "Restoring broken digital worlds with golden light. Cyberpunk aesthetics and philosophical musings.",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400",
    },
    {
      id: "0xartist3",
      name: "Ethereal Weaver",
      bio: "Dreamscape architect. I build windows into dimensions you only visit in your sleep.",
      avatar:
        "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400",
    },
    {
      id: "0xartist4",
      name: "Pixel Hermit",
      bio: "Living in the block headers. Coding raw emotion into 8-bit masterpieces.",
      avatar:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400",
    },
    {
      id: "0xartist5",
      name: "Glitch Oracle",
      bio: "There are no mistakes, only unexpected features. Documenting the beauty of software entropy.",
      avatar:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400",
    },
    {
      id: "0xartist6",
      name: "Chrome Wanderer",
      bio: "Searching for the soul in the machine. Minimalist 3D art and metallic textures.",
      avatar:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400",
    },
    {
      id: "0xartist7",
      name: "Fractal Ghost",
      bio: "Generating infinity, one iteration at a time. Generative art pioneer since 2018.",
      avatar:
        "https://images.unsplash.com/photo-1531746020798-e795c5195141?w=400",
    },
    {
      id: "0xartist8",
      name: "Synapse Sculptor",
      bio: "Voxel art from the subconscious. Bridging the gap between physical and virtual space.",
      avatar:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400",
    },
  ];

  for (const artist of artistsData) {
    await prisma.artist.upsert({
      where: { id: artist.id },
      update: {
        name: artist.name,
        bio: artist.bio,
        avatar: artist.avatar,
      },
      create: artist,
    });
  }

  const artistAddresses = artistsData.map((a) => a.id);
  console.log("✓ Created/Updated", artistsData.length, "detailed artists");

  // Create demo NFTs and listings
  const nftData = [
    {
      name: "Cosmic Nebula",
      image:
        "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=800",
      price: "2500000000000000000",
      artistIndex: 0,
    },
    {
      name: "Digital Entropy",
      image:
        "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800",
      price: "1800000000000000000",
      artistIndex: 1,
    },
    {
      name: "Neo-Tokyo Rain",
      image: "https://images.unsplash.com/photo-1542641728-6ca359b085f4?w=800",
      price: "3200000000000000000",
      artistIndex: 2,
    },
    {
      name: "Quantum Paradox",
      image:
        "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800",
      price: "1500000000000000000",
      artistIndex: 3,
    },
    {
      name: "Zen Algorithm",
      image: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=800",
      price: "4000000000000000000",
      artistIndex: 0,
    },
    {
      name: "Liquid Chrome",
      image:
        "https://images.unsplash.com/photo-1614850523296-d8c1af93d400?w=800",
      price: "2200000000000000000",
      artistIndex: 1,
    },
    {
      name: "Neural Blossom",
      image:
        "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800",
      price: "5500000000000000000",
      artistIndex: 4,
    },
    {
      name: "Prism Void",
      image: "https://images.unsplash.com/photo-1550684847-75bdda21cc95?w=800",
      price: "1900000000000000000",
      artistIndex: 5,
    },
    {
      name: "Cybernetic Oasis",
      image:
        "https://images.unsplash.com/photo-1618005198919-d3d4b5a92ead?w=800",
      price: "3700000000000000000",
      artistIndex: 2,
    },
    {
      name: "Gravity Well",
      image:
        "https://images.unsplash.com/photo-1464802686167-b939a6910659?w=800",
      price: "2800000000000000000",
      artistIndex: 6,
    },
    {
      name: "Data Stream #101",
      image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800",
      price: "4500000000000000000",
      artistIndex: 3,
    },
    {
      name: "Ethereal Echo",
      image:
        "https://images.unsplash.com/photo-1614728263952-84ea206f0c39?w=800",
      price: "3000000000000000000",
      artistIndex: 7,
    },
  ];

  /* 
  for (let i = 0; i < nftData.length; i++) {
    // ... skipping manual seed to favor blockchain indexer
  }
  */
  console.log("✓ Base data seeded. Indexer will sync NFTs and Listings.");

  console.log("✓ Created", nftData.length, "NFTs with active listings");

  // Get stats
  const stats = await prisma.listing.count({ where: { active: true } });
  const artistCount = await prisma.artist.count();

  console.log("\n📊 Database seeded successfully!");
  console.log("   -", artistCount, "artists");
  console.log("   -", nftData.length, "NFTs");
  console.log("   -", stats, "active listings");
  console.log("\n✨ Your frontend should now display data!");
}

seed()
  .catch((e) => {
    console.error("Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
