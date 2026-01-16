// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Royalty.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title MarketplaceNFT
 * @dev ERC721 NFT contract with URI storage, royalties (EIP-2981), and minting capability.
 */
contract MarketplaceNFT is ERC721URIStorage, ERC721Royalty, Ownable, ReentrancyGuard {
    uint256 private _tokenIdCounter;
    
    // Mapping to track if a token exists
    mapping(uint256 => bool) private _tokenExists;
    
    // Events
    event NFTMinted(address indexed minter, uint256 indexed tokenId, string tokenURI);
    event RoyaltySet(uint256 indexed tokenId, address receiver, uint96 feeNumerator);
    
    constructor() ERC721("Elite Premium", "ELITE") Ownable(msg.sender) {
        _tokenIdCounter = 0;
    }
    
    /**
     * @dev Mints a new NFT with metadata URI and sets royalty
     * @param to Address to mint the NFT to
     * @param uri Metadata URI for the NFT
     * @param royaltyReceiver Address to receive royalties
     * @param royaltyFeeNumerator Royalty percentage in basis points (e.g., 250 = 2.5%)
     */
    function mintNFT(
        address to,
        string memory uri,
        address royaltyReceiver,
        uint96 royaltyFeeNumerator
    ) public nonReentrant returns (uint256) {
        require(to != address(0), "Cannot mint to zero address");
        require(bytes(uri).length > 0, "URI cannot be empty");
        require(royaltyFeeNumerator <= 1000, "Royalty cannot exceed 10%");
        
        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;
        
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);
        _setTokenRoyalty(tokenId, royaltyReceiver, royaltyFeeNumerator);
        
        _tokenExists[tokenId] = true;
        
        emit NFTMinted(to, tokenId, uri);
        emit RoyaltySet(tokenId, royaltyReceiver, royaltyFeeNumerator);
        
        return tokenId;
    }
    
    /**
     * @dev Returns the total number of tokens minted
     */
    function totalSupply() public view returns (uint256) {
        return _tokenIdCounter;
    }
    
    /**
     * @dev Checks if a token exists
     */
    function exists(uint256 tokenId) public view returns (bool) {
        return _tokenExists[tokenId];
    }
    
    /**
     * @dev Burns a token (only owner can burn their own tokens)
     */
    function burn(uint256 tokenId) public {
        require(ownerOf(tokenId) == msg.sender, "Only token owner can burn");
        _tokenExists[tokenId] = false;
        _burn(tokenId);
    }
    
    // Override functions required by Solidity for multiple inheritance
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }
    
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721URIStorage, ERC721Royalty)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
