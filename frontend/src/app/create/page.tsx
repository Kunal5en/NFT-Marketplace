"use client";

import { useState, useRef } from "react";
import { useWeb3 } from "@/hooks/useWeb3";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function CreateNFT() {
  const {
    account,
    mintNFT,
    connectWallet,
    isLoading: isWeb3Loading,
  } = useWeb3();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    image: "",
    royaltyReceiver: "",
    royaltyFee: "250", // 2.5%
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      // In a real app, you'd upload this to IPFS.
      // For now, we'll use the local preview URL as the image path for the metadata demo.
      setFormData({ ...formData, image: url });
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!account) {
      await connectWallet();
      return;
    }

    if (!selectedFile && !formData.image) {
      toast.error("Please provide an image or upload a file.");
      return;
    }

    try {
      setIsSubmitting(true);

      let imageURI = formData.image;

      // Step 1: Upload image to IPFS if a file is selected
      if (selectedFile) {
        const uploadImagePromise = toast.promise(
          (async () => {
            const { safeUploadFileToIPFS } = await import("@/utils/ipfs");
            return safeUploadFileToIPFS(selectedFile);
          })(),
          {
            loading: "Uploading image...",
            success: "Image uploaded!",
            error: "Failed to upload image",
          }
        );

        imageURI = await uploadImagePromise;
      }

      // Step 2: Create and upload metadata to IPFS
      const metadata = {
        name: formData.name,
        description: formData.description,
        image: imageURI,
      };

      const metadataURIPromise = toast.promise(
        (async () => {
          const { safeUploadMetadataToIPFS } = await import("@/utils/ipfs");
          return safeUploadMetadataToIPFS(metadata);
        })(),
        {
          loading: "Creating metadata...",
          success: "Metadata created!",
          error: "Failed to create metadata",
        }
      );

      const metadataURI = await metadataURIPromise;

      // Step 3: Mint NFT with IPFS metadata URI
      const royaltyReceiver = formData.royaltyReceiver || account;
      const royaltyFee = parseInt(formData.royaltyFee);

      const mintPromise = mintNFT(metadataURI, royaltyReceiver, royaltyFee);

      await toast.promise(mintPromise, {
        loading: "Minting your NFT on the blockchain...",
        success: "NFT minted successfully! Redirecting...",
        error: (err) => `Minting failed: ${err.message}`,
      });

      setTimeout(() => router.push("/profile"), 2000);
    } catch (err: any) {
      console.error("Error creating NFT:", err);
      toast.error(err.message || "Failed to create NFT");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="pt-32 pb-20 min-h-screen animated-bg">
      <div className="container-custom px-4">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-black mb-8">
            Create <span className="gradient-text">New NFT</span>
          </h1>
          <p className="text-gray-400 mb-12 text-lg">
            Mint your digital creation as a unique NFT on the blockchain.
          </p>

          <form
            onSubmit={handleSubmit}
            className="glass-strong p-8 md:p-12 rounded-[2rem] space-y-8"
          >
            {/* Image Upload Section */}
            <div className="space-y-4">
              <label className="text-sm font-bold text-gray-300 uppercase tracking-wider">
                Upload Image
              </label>
              <div
                onClick={triggerFileInput}
                className="relative aspect-video rounded-2xl border-2 border-dashed border-white/10 bg-white/5 hover:bg-white/10 transition-all duration-300 cursor-pointer flex flex-col items-center justify-center overflow-hidden group"
              >
                {previewUrl ? (
                  <>
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="text-white font-bold">Change Image</span>
                    </div>
                  </>
                ) : (
                  <div className="text-center p-8">
                    <div className="w-16 h-16 bg-violet-500/20 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                      <svg
                        className="w-8 h-8 text-violet-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 4v16m8-8H4"
                        />
                      </svg>
                    </div>
                    <p className="text-gray-300 font-medium">
                      Click to upload or drag and drop
                    </p>
                    <p className="text-gray-500 text-sm mt-2">
                      PNG, JPG, GIF up to 10MB
                    </p>
                  </div>
                )}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*"
                  className="hidden"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-300 uppercase tracking-wider">
                NFT Name
              </label>
              <input
                required
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Cosmic Symphony #01"
                className="input"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-300 uppercase tracking-wider">
                Description
              </label>
              <textarea
                required
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe your NFT..."
                className="input min-h-[120px]"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-300 uppercase tracking-wider">
                Or Image URL
              </label>
              <input
                name="image"
                value={formData.image}
                onChange={handleChange}
                placeholder="https://example.com/image.png"
                className="input"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-300 uppercase tracking-wider">
                  Royalty Receiver (Optional)
                </label>
                <input
                  name="royaltyReceiver"
                  value={formData.royaltyReceiver}
                  onChange={handleChange}
                  placeholder="Wallet address"
                  className="input"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-300 uppercase tracking-wider">
                  Royalty Fee (BPS)
                </label>
                <input
                  name="royaltyFee"
                  value={formData.royaltyFee}
                  onChange={handleChange}
                  placeholder="e.g. 250 for 2.5%"
                  className="input"
                />
              </div>
            </div>

            <div className="pt-4">
              <button
                disabled={isSubmitting}
                type="submit"
                className="btn btn-primary w-full text-lg py-4"
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center gap-3">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Processing...
                  </div>
                ) : account ? (
                  "Mint NFT"
                ) : (
                  "Connect Wallet to Mint"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
