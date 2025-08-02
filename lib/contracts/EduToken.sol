// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract EduToken is ERC20, Ownable {
    mapping(address => bool) public educators;
    mapping(address => uint256) public lastRewardTime;
    
    uint256 public constant ASSIGNMENT_REWARD = 10 * 10**18; // 10 EDU
    uint256 public constant PEER_REVIEW_REWARD = 5 * 10**18; // 5 EDU
    uint256 public constant DAILY_REWARD_LIMIT = 100 * 10**18; // 100 EDU per day
    
    event RewardMinted(address indexed student, uint256 amount, string reason);
    event EducatorAdded(address indexed educator);

    constructor() ERC20("EduVision Token", "EDU") {
        _mint(msg.sender, 1000000 * 10**18); // Initial supply: 1M tokens
    }

    modifier onlyEducator() {
        require(educators[msg.sender] || msg.sender == owner(), "Not authorized");
        _;
    }

    function addEducator(address educator) public onlyOwner {
        educators[educator] = true;
        emit EducatorAdded(educator);
    }

    function rewardStudent(
        address student, 
        uint256 amount, 
        string memory reason
    ) public onlyEducator {
        require(amount <= DAILY_REWARD_LIMIT, "Exceeds daily limit");
        require(
            block.timestamp >= lastRewardTime[student] + 1 days || 
            lastRewardTime[student] == 0, 
            "Daily limit reached"
        );

        _mint(student, amount);
        lastRewardTime[student] = block.timestamp;
        
        emit RewardMinted(student, amount, reason);
    }

    function rewardAssignmentCompletion(address student) public onlyEducator {
        rewardStudent(student, ASSIGNMENT_REWARD, "Assignment Completion");
    }

    function rewardPeerReview(address student) public onlyEducator {
        rewardStudent(student, PEER_REVIEW_REWARD, "Peer Review");
    }
}
