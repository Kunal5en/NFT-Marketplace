/**
 * IPFS Upload Utilities using Pinata
 * Handles file and metadata uploads to IPFS
 */

const PINATA_API_KEY = process.env.NEXT_PUBLIC_PINATA_API_KEY;
const PINATA_SECRET_KEY = process.env.NEXT_PUBLIC_PINATA_SECRET_KEY;
const PINATA_JWT = process.env.NEXT_PUBLIC_PINATA_JWT;
const IPFS_GATEWAY =
  process.env.NEXT_PUBLIC_IPFS_GATEWAY || "https://gateway.pinata.cloud/ipfs/";

export interface NFTMetadata {
  name: string;
  description: string;
  image: string;
  attributes?: Array<{
    trait_type: string;
    value: string | number;
  }>;
}

/**
 * Upload a file to IPFS using Pinata
 */
export async function uploadFileToIPFS(file: File): Promise<string> {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const metadata = JSON.stringify({
      name: file.name,
    });
    formData.append("pinataMetadata", metadata);

    const options = JSON.stringify({
      cidVersion: 1,
    });
    formData.append("pinataOptions", options);

    const response = await fetch(
      "https://api.pinata.cloud/pinning/pinFileToIPFS",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${PINATA_JWT}`,
        },
        body: formData,
      },
    );

    if (!response.ok) {
      throw new Error(`Failed to upload file: ${response.statusText}`);
    }

    const data = await response.json();
    return `ipfs://${data.IpfsHash}`;
  } catch (error) {
    console.error("Error uploading file to IPFS:", error);
    throw error;
  }
}

/**
 * Upload JSON metadata to IPFS using Pinata
 */
export async function uploadMetadataToIPFS(
  metadata: NFTMetadata,
): Promise<string> {
  try {
    const response = await fetch(
      "https://api.pinata.cloud/pinning/pinJSONToIPFS",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${PINATA_JWT}`,
        },
        body: JSON.stringify({
          pinataContent: metadata,
          pinataMetadata: {
            name: `${metadata.name} - Metadata`,
          },
        }),
      },
    );

    if (!response.ok) {
      throw new Error(`Failed to upload metadata: ${response.statusText}`);
    }

    const data = await response.json();
    return `ipfs://${data.IpfsHash}`;
  } catch (error) {
    console.error("Error uploading metadata to IPFS:", error);
    throw error;
  }
}

/**
 * Fetch metadata from IPFS
 */
export async function fetchMetadataFromIPFS(
  tokenURI: string,
): Promise<NFTMetadata | null> {
  try {
    // Handle data URI (mock metadata)
    if (tokenURI.startsWith("data:")) {
      const base64Data = tokenURI.split(",")[1];
      const jsonString = atob(base64Data);
      const metadata = JSON.parse(jsonString);
      return metadata;
    }

    // Handle HTTP URLs directly
    if (tokenURI.startsWith("http")) {
      const response = await fetch(tokenURI);
      if (!response.ok) {
        console.warn(`Failed to fetch metadata: ${response.statusText}`);
        return null;
      }
      const metadata = await response.json();

      // Convert image URL if it's ipfs://
      if (metadata.image?.startsWith("ipfs://")) {
        metadata.image = metadata.image.replace("ipfs://", IPFS_GATEWAY);
      }

      return metadata;
    }

    // Convert ipfs:// to https gateway URL
    const url = tokenURI.replace("ipfs://", IPFS_GATEWAY);

    const response = await fetch(url);
    if (!response.ok) {
      console.warn(
        `Failed to fetch metadata from IPFS: ${response.statusText}`,
      );
      return null;
    }

    const metadata = await response.json();

    // Convert image URL if it's ipfs://
    if (metadata.image?.startsWith("ipfs://")) {
      metadata.image = metadata.image.replace("ipfs://", IPFS_GATEWAY);
    }

    return metadata;
  } catch (error) {
    console.error("Error fetching metadata from IPFS:", error);
    return null;
  }
}

/**
 * Convert IPFS URI to HTTP gateway URL
 */
export function ipfsToHttp(ipfsUri: string): string {
  if (!ipfsUri) return "";
  if (ipfsUri.startsWith("http")) return ipfsUri;
  return ipfsUri.replace("ipfs://", IPFS_GATEWAY);
}

/**
 * Validate IPFS configuration
 */
export function isIPFSConfigured(): boolean {
  return !!(PINATA_JWT || (PINATA_API_KEY && PINATA_SECRET_KEY));
}

/**
 * Safe wrapper for uploadFileToIPFS - uses mock data if IPFS not configured
 */
export async function safeUploadFileToIPFS(file: File): Promise<string> {
  if (!isIPFSConfigured()) {
    console.warn("IPFS not configured - using mock image URL");
    // Create a data URL from the file for local preview
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(reader.result as string);
      };
      reader.readAsDataURL(file);
    });
  }
  return uploadFileToIPFS(file);
}

/**
 * Safe wrapper for uploadMetadataToIPFS - uses mock data if IPFS not configured
 */
export async function safeUploadMetadataToIPFS(
  metadata: NFTMetadata,
): Promise<string> {
  if (!isIPFSConfigured()) {
    console.warn("IPFS not configured - using mock metadata URI");
    // Create a data URI with the metadata
    const metadataString = JSON.stringify(metadata);
    return `data:application/json;base64,${btoa(metadataString)}`;
  }
  return uploadMetadataToIPFS(metadata);
}
