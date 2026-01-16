// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/token/common/ERC2981.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title NFTMarketplace
 * @dev Decentralized NFT marketplace with fixed-price listings, royalty enforcement, and platform fees.
 */
contract NFTMarketplace is ReentrancyGuard, Ownable {
    // Platform fee (in basis points, e.g., 250 = 2.5%)
    uint96 public platformFee;
    address payable public feeRecipient;
    
    struct Listing {
        address seller;
        address nftContract;
        uint256 tokenId;
        uint256 price;
        bool active;
    }
    
    // Mapping from listing ID to Listing
    mapping(uint256 => Listing) public listings;
    uint256 private _listingIdCounter;
    
    // Events
    event Listed(
        uint256 indexed listingId,
        address indexed seller,
        address indexed nftContract,
        uint256 tokenId,
        uint256 price
    );
    
    event Sale(
        uint256 indexed listingId,
        address indexed buyer,
        address indexed seller,
        address nftContract,
        uint256 tokenId,
        uint256 price,
        uint256 royaltyAmount,
        uint256 platformFeeAmount
    );
    
    event ListingCancelled(uint256 indexed listingId);
    event ListingUpdated(uint256 indexed listingId, uint256 newPrice);
    event PlatformFeeUpdated(uint96 newFee);
    event FeeRecipientUpdated(address newRecipient);
    
    constructor(uint96 _platformFee, address payable _feeRecipient) Ownable(msg.sender) {
        require(_platformFee <= 1000, "Platform fee cannot exceed 10%");
        require(_feeRecipient != address(0), "Fee recipient cannot be zero address");
        
        platformFee = _platformFee;
        feeRecipient = _feeRecipient;
        _listingIdCounter = 0;
    }
    
    /**
     * @dev List an NFT for sale
     * @param nftContract Address of the NFT contract
     * @param tokenId Token ID to list
     * @param price Listing price in wei
     */
    function listNFT(
        address nftContract,
        uint256 tokenId,
        uint256 price
    ) external nonReentrant returns (uint256) {
        require(price > 0, "Price must be greater than zero");
        
        IERC721 nft = IERC721(nftContract);
        require(nft.ownerOf(tokenId) == msg.sender, "You are not the owner");
        require(
            nft.isApprovedForAll(msg.sender, address(this)) || 
            nft.getApproved(tokenId) == address(this),
            "Marketplace not approved"
        );
        
        uint256 listingId = _listingIdCounter;
        _listingIdCounter++;
        
        listings[listingId] = Listing({
            seller: msg.sender,
            nftContract: nftContract,
            tokenId: tokenId,
            price: price,
            active: true
        });
        
        emit Listed(listingId, msg.sender, nftContract, tokenId, price);
        
        return listingId;
    }
    
    /**
     * @dev Buy an NFT from a listing
     * @param listingId ID of the listing to purchase
     */
    function buyNFT(uint256 listingId) external payable nonReentrant {
        Listing storage listing = listings[listingId];
        
        require(listing.active, "Listing is not active");
        require(msg.value == listing.price, "Incorrect payment amount");
        require(msg.sender != listing.seller, "Cannot buy your own NFT");
        
        IERC721 nft = IERC721(listing.nftContract);
        require(nft.ownerOf(listing.tokenId) == listing.seller, "Seller no longer owns the NFT");
        
        // Mark as inactive before transfers (Checks-Effects-Interactions pattern)
        listing.active = false;
        
        // Calculate fees
        uint256 platformFeeAmount = (listing.price * platformFee) / 10000;
        uint256 royaltyAmount = 0;
        address royaltyReceiver = address(0);
        
        // Check if NFT supports EIP-2981 royalties
        if (_supportsERC2981(listing.nftContract)) {
            (royaltyReceiver, royaltyAmount) = ERC2981(listing.nftContract).royaltyInfo(
                listing.tokenId,
                listing.price
            );
        }
        
        uint256 sellerProceeds = listing.price - platformFeeAmount - royaltyAmount;
        
        // Transfer NFT to buyer
        nft.safeTransferFrom(listing.seller, msg.sender, listing.tokenId);
        
        // Transfer funds
        if (platformFeeAmount > 0) {
            (bool feeSuccess, ) = feeRecipient.call{value: platformFeeAmount}("");
            require(feeSuccess, "Platform fee transfer failed");
        }
        
        if (royaltyAmount > 0 && royaltyReceiver != address(0)) {
            (bool royaltySuccess, ) = payable(royaltyReceiver).call{value: royaltyAmount}("");
            require(royaltySuccess, "Royalty transfer failed");
        }
        
        (bool sellerSuccess, ) = payable(listing.seller).call{value: sellerProceeds}("");
        require(sellerSuccess, "Seller payment failed");
        
        emit Sale(
            listingId,
            msg.sender,
            listing.seller,
            listing.nftContract,
            listing.tokenId,
            listing.price,
            royaltyAmount,
            platformFeeAmount
        );
    }
    
    /**
     * @dev Cancel a listing
     * @param listingId ID of the listing to cancel
     */
    function cancelListing(uint256 listingId) external nonReentrant {
        Listing storage listing = listings[listingId];
        
        require(listing.active, "Listing is not active");
        require(listing.seller == msg.sender, "Only seller can cancel");
        
        listing.active = false;
        
        emit ListingCancelled(listingId);
    }
    
    /**
     * @dev Update listing price
     * @param listingId ID of the listing to update
     * @param newPrice New price in wei
     */
    function updateListingPrice(uint256 listingId, uint256 newPrice) external nonReentrant {
        Listing storage listing = listings[listingId];
        
        require(listing.active, "Listing is not active");
        require(listing.seller == msg.sender, "Only seller can update");
        require(newPrice > 0, "Price must be greater than zero");
        
        listing.price = newPrice;
        
        emit ListingUpdated(listingId, newPrice);
    }
    
    /**
     * @dev Update platform fee (only owner)
     * @param newFee New fee in basis points
     */
    function updatePlatformFee(uint96 newFee) external onlyOwner {
        require(newFee <= 1000, "Fee cannot exceed 10%");
        platformFee = newFee;
        emit PlatformFeeUpdated(newFee);
    }
    
    /**
     * @dev Update fee recipient (only owner)
     * @param newRecipient New recipient address
     */
    function updateFeeRecipient(address payable newRecipient) external onlyOwner {
        require(newRecipient != address(0), "Cannot be zero address");
        feeRecipient = newRecipient;
        emit FeeRecipientUpdated(newRecipient);
    }
    
    /**
     * @dev Get total number of listings created
     */
    function totalListings() external view returns (uint256) {
        return _listingIdCounter;
    }
    
    /**
     * @dev Check if contract supports ERC2981
     */
    function _supportsERC2981(address nftContract) private view returns (bool) {
        try IERC721(nftContract).supportsInterface(0x2a55205a) returns (bool supported) {
            return supported;
        } catch {
            return false;
        }
    }
    
    /**
     * @dev Retrieve listing details
     */
    function getListing(uint256 listingId) external view returns (Listing memory) {
        return listings[listingId];
    }
}
