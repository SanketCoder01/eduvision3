const { ethers } = require("hardhat")

async function main() {
  console.log("Deploying EduVision Web3 contracts...")

  // Deploy EduToken
  const EduToken = await ethers.getContractFactory("EduToken")
  const eduToken = await EduToken.deploy()
  await eduToken.deployed()
  console.log("EduToken deployed to:", eduToken.address)

  // Deploy LearningNFT
  const LearningNFT = await ethers.getContractFactory("LearningNFT")
  const learningNFT = await LearningNFT.deploy()
  await learningNFT.deployed()
  console.log("LearningNFT deployed to:", learningNFT.address)

  // Deploy DAO
  const DAOGovernance = await ethers.getContractFactory("EduVisionDAO")
  const dao = await DAOGovernance.deploy(eduToken.address)
  await dao.deployed()
  console.log("EduVisionDAO deployed to:", dao.address)

  // Setup initial configuration
  await eduToken.addEducator("0x1234567890123456789012345678901234567890") // Add initial educator

  console.log("\n=== Deployment Summary ===")
  console.log("EduToken:", eduToken.address)
  console.log("LearningNFT:", learningNFT.address)
  console.log("EduVisionDAO:", dao.address)
  console.log("========================")
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
