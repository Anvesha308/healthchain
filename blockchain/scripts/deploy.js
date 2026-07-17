// blockchain/scripts/deploy.js
// Deploys HealthRecordRegistry.sol to whatever network Hardhat is
// configured for (local Hardhat network, Sepolia testnet, etc.).
//
// Run with:  npx hardhat run scripts/deploy.js --network sepolia

const hre = require('hardhat');

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log('Deploying HealthRecordRegistry with account:', deployer.address);

  const Registry = await hre.ethers.getContractFactory('HealthRecordRegistry');
  const registry = await Registry.deploy();
  await registry.waitForDeployment();

  const address = await registry.getAddress();
  console.log('HealthRecordRegistry deployed to:', address);

  // Automatically authorize the deployer's own wallet as a demo hospital
  // so the contract is immediately usable for testing.
  const tx = await registry.authorizeHospital(deployer.address);
  await tx.wait();
  console.log('Deployer wallet authorized as a hospital for testing.');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
