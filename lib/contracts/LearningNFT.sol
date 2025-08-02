// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

contract LearningNFT is ERC721, ERC721URIStorage, Ownable {
    using Counters for Counters.Counter;
    Counters.Counter private _tokenIdCounter;

    struct Achievement {
        uint256 courseId;
        string courseName;
        uint256 score;
        uint256 timestamp;
        string verificationHash;
    }

    mapping(uint256 => Achievement) public achievements;
    mapping(address => uint256[]) public userAchievements;

    event AchievementMinted(
        address indexed student,
        uint256 indexed tokenId,
        uint256 courseId,
        uint256 score
    );

    constructor() ERC721("EduVision Learning NFT", "EDUNFT") {}

    function mintAchievement(
        address to,
        uint256 courseId,
        string memory courseName,
        uint256 score,
        string memory tokenURI,
        string memory verificationHash
    ) public onlyOwner returns (uint256) {
        uint256 tokenId = _tokenIdCounter.current();
        _tokenIdCounter.increment();

        _safeMint(to, tokenId);
        _setTokenURI(tokenId, tokenURI);

        achievements[tokenId] = Achievement({
            courseId: courseId,
            courseName: courseName,
            score: score,
            timestamp: block.timestamp,
            verificationHash: verificationHash
        });

        userAchievements[to].push(tokenId);

        emit AchievementMinted(to, tokenId, courseId, score);
        return tokenId;
    }

    function getUserAchievements(address user) public view returns (uint256[] memory) {
        return userAchievements[user];
    }

    function getAchievement(uint256 tokenId) public view returns (Achievement memory) {
        return achievements[tokenId];
    }

    // Override required functions
    function _burn(uint256 tokenId) internal override(ERC721, ERC721URIStorage) {
        super._burn(tokenId);
    }

    function tokenURI(uint256 tokenId) public view override(ERC721, ERC721URIStorage) returns (string memory) {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId) public view override(ERC721, ERC721URIStorage) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}
