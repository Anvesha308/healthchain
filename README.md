# HealthChain — Blockchain-Secured Health Record & Welfare Scheme Platform

A full-stack web application that gives patients a single place to manage
their health records and discover/enroll in government health-insurance and
welfare schemes, while using Ethereum to make every record **tamper-evident**.

## How it works

1. **Patient logs in with a wallet (React + ethers.js).** MetaMask connects
   the patient's Ethereum address, which doubles as their identity.
2. **Hospitals upload records (Node/Express + MongoDB).** The record file is
   hashed (SHA-256), the metadata is stored in MongoDB, and the hash is sent
   to Ethereum.
3. **The hash is anchored on-chain (Solidity smart contract).** Only
   authorized hospital wallets can write. Anyone can later re-hash the file
   and compare it to the on-chain value — if a record was altered after the
   fact, the hashes won't match, exposing the tampering immediately.
4. **Scheme matching (Express + MongoDB).** The backend compares a patient's
   income category, age, and state against each scheme's eligibility rules
   and returns only the schemes they qualify for, so patients don't have to
   dig through eligibility PDFs themselves.

```
┌─────────────┐      REST API       ┌──────────────┐     ethers.js     ┌────────────────────────┐
│   React     │ <-----------------> │  Express +   │ <---------------> │  HealthRecordRegistry   │
│  Frontend   │                     │  MongoDB     │                   │  (Ethereum smart        │
│ (patients,  │                     │  (patients,  │                   │   contract — hash-only  │
│  hospitals) │                     │  records,    │                   │   storage)               │
│             │                     │  schemes)    │                   │                          │
└─────────────┘                     └──────────────┘                   └────────────────────────┘
```

## Tech stack breakdown

| Layer | Tech | Responsibility |
|---|---|---|
| Frontend | React, HTML/CSS/JS, ethers.js | Patient dashboard, record viewer, wallet auth, scheme browser |
| Backend/DB | Node.js, Express, MongoDB (Mongoose) | REST API, patient/hospital/scheme data, eligibility matching |
| Blockchain | Solidity, Hardhat, Ethereum (Sepolia testnet) | Tamper-evident hash anchoring, on-chain verification |

## Project structure

```
healthchain-project/
├── frontend/                  # React app (HTML/CSS/JS/React)
│   └── src/
│       ├── components/        # PatientDashboard, HealthRecords, SchemeAccess, WalletConnect
│       ├── styles/App.css
│       └── App.jsx
├── backend/                   # Node/Express + MongoDB
│   ├── models/                # Patient, HealthRecord, Scheme, Hospital
│   ├── routes/                # patients.js, records.js, schemes.js
│   ├── config/db.js
│   └── server.js
└── blockchain/                # Ethereum / Solidity
    ├── contracts/HealthRecordRegistry.sol
    ├── scripts/deploy.js
    ├── services/web3Service.js
    └── hardhat.config.js
```

## Setup

### 1. Blockchain (deploy the contract first)
```bash
cd blockchain
npm install
npx hardhat compile
npx hardhat run scripts/deploy.js --network sepolia
# copy the deployed contract address into backend/.env as CONTRACT_ADDRESS
```

### 2. Backend
```bash
cd backend
npm install
# create a .env file with:
#   MONGO_URI=mongodb://localhost:27017/healthchain
#   RPC_URL=<your Sepolia RPC URL, e.g. from Alchemy/Infura>
#   HOSPITAL_PRIVATE_KEY=<a hospital wallet's private key>
#   CONTRACT_ADDRESS=<address from the deploy step>
#   PORT=5000
npm run dev
```

### 3. Frontend
```bash
cd frontend
npm install
# create a .env file with:
#   REACT_APP_API_BASE=http://localhost:5000/api
npm start
```

## Resume bullet points (refined)

- Engineered a full-stack web application (React, Node.js, MongoDB) for
  managing patient health records and matching patients to eligible
  government health-insurance and welfare schemes based on income, age,
  and location.
- Designed and deployed an Ethereum smart contract (Solidity, Hardhat) that
  anchors SHA-256 hashes of health records on-chain, enabling tamper-evident
  storage without exposing sensitive medical data on a public ledger.
- Built a wallet-based authentication flow (ethers.js, MetaMask) and a
  record-verification feature that re-hashes uploaded files and compares
  them against on-chain values to detect unauthorized changes.
- Improved hospital-to-scheme coordination by modeling hospitals, patients,
  and schemes as linked MongoDB collections, enabling transparent,
  auditable data sharing across institutions.

## Notes for extending this into a stronger portfolio piece

- Add role-based access (patient vs. hospital vs. government admin) with
  JWT auth layered on top of the wallet address.
- Store the actual record files on IPFS instead of a generic `fileUrl` for
  a fully decentralized storage story.
- Add a Hardhat test suite (`test/HealthRecordRegistry.test.js`) — having
  tests for the smart contract is a strong signal in interviews.
- Deploy the frontend on Vercel and the backend on Render/Railway with a
  live demo link for your resume.
