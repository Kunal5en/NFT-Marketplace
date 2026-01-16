import { useQuery } from "@tanstack/react-query";
import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export interface BackendNFT {
  id: string;
  tokenId: string;
  name: string;
  image: string;
  createdAt: string;
  collectionId: string;
  creatorId: string;
  ownerId: string;
  collection?: {
    id: string;
    name: string;
    symbol: string;
  };
  creator?: Artist;
}

export interface Artist {
  id: string;
  name: string | null;
  bio: string | null;
  avatar: string | null;
  nftsCreated?: BackendNFT[];
  nftsOwned?: BackendNFT[];
  activities?: Activity[];
  listings?: Listing[];
  _count?: {
    nftsCreated: number;
    nftsOwned: number;
    listings: number;
    activities: number;
  };
}

export interface Activity {
  id: string;
  type: string;
  fromAddress: string | null;
  toAddress: string | null;
  price: string | null;
  nftId: string | null;
  artistId: string;
  timestamp: string;
  nft?: {
    id: string;
    tokenId: string;
    name: string;
  };
}

export interface Listing {
  id: string;
  tokenId: string;
  name: string;
  image: string;
  price: string;
  seller: string | { id: string; name: string | null };
  active: boolean;
  createdAt: string;
  creator: string;
  collectionId: string;
}

export interface MarketplaceStats {
  artists: number;
  nfts: number;
  listings: number;
  collections: number;
  totalVolume: string;
}

export const useStats = () => {
  return useQuery<MarketplaceStats>({
    queryKey: ["stats"],
    queryFn: async () => {
      const { data } = await axios.get(`${API_URL}/api/stats`);
      return data;
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });
};

export const useArtists = (limit = 10) => {
  return useQuery<Artist[]>({
    queryKey: ["artists", limit],
    queryFn: async () => {
      const { data } = await axios.get(`${API_URL}/api/artists?limit=${limit}`);
      return data;
    },
  });
};

export const useListings = (limit?: number) => {
  return useQuery<Listing[]>({
    queryKey: ["listings", limit],
    queryFn: async () => {
      const url = limit
        ? `${API_URL}/api/listings?limit=${limit}`
        : `${API_URL}/api/listings`;
      const { data } = await axios.get(url);
      return data;
    },
  });
};

export const useCollections = () => {
  return useQuery({
    queryKey: ["collections"],
    queryFn: async () => {
      const { data } = await axios.get(`${API_URL}/api/collections`);
      return data;
    },
  });
};

export const useArtist = (id: string) => {
  return useQuery<Artist>({
    queryKey: ["artist", id],
    queryFn: async () => {
      const { data } = await axios.get(`${API_URL}/api/artists/${id}`);
      return data;
    },
    enabled: !!id,
  });
};

export const updateArtist = async (
  id: string,
  data: { name?: string; bio?: string; avatar?: string },
) => {
  const { data: response } = await axios.post(
    `${API_URL}/api/artists/${id}`,
    data,
  );
  return response;
};
