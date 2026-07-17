// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title HealthRecordRegistry
/// @notice Anchors SHA-256 hashes of patient health records on-chain so that
///         any tampering with the off-chain file becomes detectable.
///         The contract never stores the actual medical data — only hashes —
///         which keeps it cheap to use and avoids putting sensitive
///         health information on a public ledger.
contract HealthRecordRegistry {
    /// @dev Each patient (identified by an off-chain MongoDB _id string)
    ///      maps to a list of record hashes anchored over time.
    struct RecordEntry {
        bytes32 recordHash;
        address anchoredBy;   // hospital wallet that submitted it
        uint256 timestamp;
    }

    // patientId (keccak256 of the Mongo _id string) => array of anchored records
    mapping(bytes32 => RecordEntry[]) private patientRecords;

    // Only wallets belonging to registered, empaneled hospitals may anchor records
    mapping(address => bool) public authorizedHospitals;
    address public admin;

    event HospitalAuthorized(address indexed hospital);
    event RecordAnchored(bytes32 indexed patientId, bytes32 recordHash, address indexed hospital, uint256 timestamp);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Not authorized: admin only");
        _;
    }

    modifier onlyAuthorizedHospital() {
        require(authorizedHospitals[msg.sender], "Not authorized: hospital not registered");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    /// @notice Admin whitelists a hospital's wallet so it can anchor records
    function authorizeHospital(address hospitalWallet) external onlyAdmin {
        authorizedHospitals[hospitalWallet] = true;
        emit HospitalAuthorized(hospitalWallet);
    }

    /// @notice Anchor a new record hash for a given patient
    /// @param patientId keccak256 hash of the patient's off-chain Mongo _id
    /// @param recordHash SHA-256 hash of the health record file (as bytes32)
    function anchorRecord(bytes32 patientId, bytes32 recordHash) external onlyAuthorizedHospital {
        patientRecords[patientId].push(
            RecordEntry({ recordHash: recordHash, anchoredBy: msg.sender, timestamp: block.timestamp })
        );
        emit RecordAnchored(patientId, recordHash, msg.sender, block.timestamp);
    }

    /// @notice Returns the most recently anchored hash for a patient's latest record
    function getLatestRecordHash(bytes32 patientId) external view returns (bytes32) {
        RecordEntry[] storage entries = patientRecords[patientId];
        require(entries.length > 0, "No records anchored for this patient");
        return entries[entries.length - 1].recordHash;
    }

    /// @notice Returns the full anchoring history for a patient (for audit trails)
    function getRecordHistory(bytes32 patientId)
        external
        view
        returns (bytes32[] memory hashes, address[] memory hospitals, uint256[] memory timestamps)
    {
        RecordEntry[] storage entries = patientRecords[patientId];
        hashes = new bytes32[](entries.length);
        hospitals = new address[](entries.length);
        timestamps = new uint256[](entries.length);

        for (uint256 i = 0; i < entries.length; i++) {
            hashes[i] = entries[i].recordHash;
            hospitals[i] = entries[i].anchoredBy;
            timestamps[i] = entries[i].timestamp;
        }
    }

    /// @notice Verifies whether a given hash matches what's on-chain for a patient
    function verifyRecord(bytes32 patientId, bytes32 recordHash) external view returns (bool) {
        RecordEntry[] storage entries = patientRecords[patientId];
        for (uint256 i = 0; i < entries.length; i++) {
            if (entries[i].recordHash == recordHash) {
                return true;
            }
        }
        return false;
    }
}
