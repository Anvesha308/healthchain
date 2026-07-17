// blockchain/services/web3Service.js
// Bridges the Node/Express backend to the deployed HealthRecordRegistry
// smart contract using ethers.js. This is the "glue" layer: the backend
// calls these functions instead of talking to the blockchain directly.

const { ethers } = require('ethers');
require('dotenv').config();

const CONTRACT_ABI = [
  'function anchorRecord(bytes32 patientId, bytes32 recordHash) external',
  'function getLatestRecordHash(bytes32 patientId) external view returns (bytes32)',
  'function verifyRecord(bytes32 patientId, bytes32 recordHash) external view returns (bool)',
  'function getRecordHistory(bytes32 patientId) external view returns (bytes32[], address[], uint256[])',
];

const provider = new ethers.JsonRpcProvider(process.env.RPC_URL); // e.g. Infura/Alchemy Sepolia URL
const signer = new ethers.Wallet(process.env.HOSPITAL_PRIVATE_KEY, provider); // hospital's authorized wallet
const contract = new ethers.Contract(process.env.CONTRACT_ADDRESS, CONTRACT_ABI, signer);

/**
 * Converts a Mongo ObjectId string into a bytes32 value the contract expects.
 */
function toBytes32Id(mongoIdString) {
  return ethers.keccak256(ethers.toUtf8Bytes(mongoIdString));
}

/**
 * Converts a hex SHA-256 hash string into bytes32 for the contract.
 */
function hashToBytes32(hexHash) {
  return '0x' + hexHash;
}

/**
 * Anchors a new record hash on-chain for a given patient.
 * Returns the transaction hash and block number for audit logging in MongoDB.
 */
async function anchorRecordHash(patientMongoId, recordHashHex) {
  const patientId = toBytes32Id(patientMongoId);
  const recordHash = hashToBytes32(recordHashHex);

  const tx = await contract.anchorRecord(patientId, recordHash);
  const receipt = await tx.wait();

  return {
    txHash: receipt.hash,
    blockNumber: receipt.blockNumber,
  };
}

/**
 * Fetches the latest on-chain hash for a patient — used to compare against
 * a freshly computed hash of the current file to detect tampering.
 */
async function verifyRecordHash(patientMongoId) {
  const patientId = toBytes32Id(patientMongoId);
  const onChainHash = await contract.getLatestRecordHash(patientId);
  return onChainHash.replace(/^0x/, ''); // strip 0x to match stored hex format
}

module.exports = { anchorRecordHash, verifyRecordHash, toBytes32Id };
