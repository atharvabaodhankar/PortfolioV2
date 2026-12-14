// Hand-written case studies served at /projects/<slug>.
// Plain data (no JSX) so the build-time prerenderer can read it as well as the React pages.

export const CASE_STUDIES = {
  'erc4337-kit': {
    title: 'erc4337-kit',
    subtitle: 'A Lightweight, Type-Safe TS/JS SDK for ERC-4337 Account Abstraction',
    category: 'Developer Tooling / Web3',
    seoTitle: 'erc4337-kit — SDK for ERC-4337 Account Abstraction | Atharva Baodhankar',
    seoDescription: 'erc4337-kit is a lightweight, type-safe TypeScript/JavaScript SDK for ERC-4337 Account Abstraction. Easily assemble, sign, and send UserOperations. Built by Atharva Baodhankar.',
    description: `Working with account abstraction smart contracts can be complex due to the multi-step process of constructing, signing, and gas-estimating UserOperations. 

erc4337-kit is a production-grade TypeScript/JavaScript SDK designed to streamline the implementation of ERC-4337. It wraps complex interactions with smart accounts, bundlers, and paymasters into intuitive, developer-friendly methods. 

Whether you are building a custom smart contract wallet, setting up social logins, or implementing gas sponsorship (gasless transactions), erc4337-kit handles the cryptography, ABI encoding, and RPC communication under the hood.`,
    highlights: [
      'Type-safe UserOperation construction and validation',
      'Plug-and-play bundler client integration',
      'Paymaster helper functions for sponsorship and gas payment in ERC-20 tokens',
      'Extensive testing suite using local Hardhat/Anvil networks'
    ],
    technologies: ['TypeScript', 'Viem', 'Ethers.js', 'Solidity', 'ERC-4337', 'NPM', 'Node.js'],
    github: 'https://github.com/atharvabaodhankar/erc4337-kit',
    live: 'https://www.npmjs.com/package/erc4337-kit'
  },
  'chainvidya': {
    title: 'ChainVidya',
    subtitle: 'Decentralized Peer-to-Peer Learning & Education Verification Platform',
    category: 'Web3 / Education',
    seoTitle: 'ChainVidya — Decentralized Peer-to-Peer Learning | Atharva Baodhankar',
    seoDescription: 'ChainVidya is a decentralized peer-to-peer learning platform built on Ethereum and IPFS, featuring verifiable proof-of-knowledge tokens and academic credential sharing. Built by Atharva Baodhankar.',
    description: `Traditional online learning environments are centralized, siloed, and fail to cryptographically verify peer study sessions or informal mentoring. 

ChainVidya is a Web3-native learning platform designed to decentralize education. It allows students, tutors, and researchers to share study materials on IPFS, organize peer-to-peer study sessions, and issue digital proof-of-participation tokens.

All knowledge contributions, study session completions, and peer reviews are recorded on-chain, creating a transparent, cryptographic resume for students and educators alike.`,
    highlights: [
      'IPFS-backed decentralized file sharing for academic notes',
      'On-chain proof of participation & learning certificates',
      'Gas-optimized smart contracts for study group organization',
      'Smooth responsive frontend with Web3 wallet support'
    ],
    technologies: ['Solidity', 'Next.js', 'IPFS', 'Ethereum', 'Tailwind CSS', 'Hardhat'],
    github: 'https://github.com/atharvabaodhankar/ChainVidya',
    live: 'https://chainvidya.vercel.app'
  },
  'zeroleak': {
    title: 'ZeroLeak',
    subtitle: 'Privacy-Focused Zero-Disclosure File Transfer & Storage Utility',
    category: 'Security / Cryptography',
    seoTitle: 'ZeroLeak — Privacy-Preserving File Transfer | Atharva Baodhankar',
    seoDescription: 'ZeroLeak is a privacy-first file sharing utility leveraging client-side encryption and decentralized networks for secure, zero-leak file exchanges. Built by Atharva Baodhankar.',
    description: `ZeroLeak is a utility designed for secure file transfer and decentralized storage. It utilizes client-side AES-256-GCM encryption to ensure files are fully encrypted before leaving the user's browser, preventing server-side administrators or intermediaries from viewing the contents.

Uploaded files are split, encrypted, and distributed across the decentralized IPFS network (via Web3.Storage/Filecoin). File recovery is managed through cryptographically verified access tokens, ensuring absolute file privacy and data sovereignty.`,
    highlights: [
      'End-to-end client-side encryption using Web Crypto API',
      'Decentralized storage with IPFS and Filecoin integrations',
      'Disposable access links with auto-expiry tokens',
      'No registration or personal metadata collection'
    ],
    technologies: ['React', 'IPFS', 'Web Crypto API', 'Tailwind CSS', 'Vite'],
    github: 'https://github.com/atharvabaodhankar/ZeroLeak',
    live: 'https://zeroleak.vercel.app'
  },
  'roadsense': {
    title: 'RoadSense',
    subtitle: 'Decentralized Crowdsourced Road Quality Mapping & Reward System',
    category: 'IoT / Web3 / Mobile',
    seoTitle: 'RoadSense — Crowdsourced Road Quality Mapping | Atharva Baodhankar',
    seoDescription: 'RoadSense maps urban road conditions by analyzing crowdsourced telemetry data and incentivizes drivers with Web3 rewards. Built by Atharva Baodhankar.',
    description: `Local municipalities often struggle to map potholes and evaluate road conditions in real-time, resulting in delayed repairs and vehicle damage.

RoadSense leverages crowdsourced mobile telemetry (accelerometer, gyroscope, GPS) to classify road quality. The application tracks vibration metrics as users drive, maps pothole clusters, and uploads the analyzed data to a public dashboard. 

To encourage participation, drivers are rewarded with Web3 tokens via an Ethereum smart contract when submitting validated road quality reports.`,
    highlights: [
      'Mobile telemetry analysis for pothole and bumper detection',
      'Dynamic mapping visualization using Leaflet and OpenStreetMap',
      'Token reward smart contracts with anti-spam telemetry validation',
      'Sleek analytical admin dashboard for municipal insights'
    ],
    technologies: ['React Native', 'Leaflet.js', 'Solidity', 'Web3', 'Node.js', 'Firebase'],
    github: 'https://github.com/atharvabaodhankar/RoadSense',
    live: 'https://roadsense.vercel.app'
  },
  'plugmail': {
    title: 'PlugMail',
    subtitle: 'Web3-Native Email Client with Wallet Authentication & Encrypted Delivery',
    category: 'Web3 / Communication',
    seoTitle: 'PlugMail — Web3-Native Encrypted Email | Atharva Baodhankar',
    seoDescription: 'PlugMail connects standard email protocols to Web3 wallets, offering end-to-end encrypted mail delivery using public key cryptography. Built by Atharva Baodhankar.',
    description: `Standard email platforms lack native integration with cryptographic wallets and do not support end-to-end encryption by default.

PlugMail bridges this gap by offering a Web3-native email experience. Users log in securely with their Ethereum wallets (MetaMask/WalletConnect), which derive cryptographic keypairs. 

Emails sent between PlugMail users are automatically encrypted using the recipient's public key before delivery, ensuring that only the intended recipient can read the message, all while maintaining compatibility with legacy SMTP/IMAP configurations.`,
    highlights: [
      'Ethereum wallet authentication (SIWE - Sign-In with Ethereum)',
      'End-to-end encryption using PGP / public key cryptography',
      'Legacy mail server bridge (SMTP/IMAP integrations)',
      'Clean, glassmorphic UI matching modern email app design'
    ],
    technologies: ['React', 'Node.js', 'Sign-In with Ethereum', 'PGP', 'Socket.io', 'Tailwind CSS'],
    github: 'https://github.com/atharvabaodhankar/PlugMail',
    live: 'https://plugmail.vercel.app'
  }
};

// ZKredential has its own bespoke page (ZKredential.jsx); this is its search/preview summary.
export const ZKREDENTIAL = {
  title: 'ZKredential',
  subtitle: 'Decentralized Academic Credentials with Zero-Knowledge Proofs',
  category: 'Web3 / Zero-Knowledge',
  seoTitle: 'ZKredential — Zero-Knowledge Academic Credentials | Atharva Baodhankar',
  seoDescription: 'ZKredential verifies academic credentials with zero-knowledge proofs (Circom, Groth16) and ERC-5192 soulbound NFTs on Polygon. Top 15 at the Velora 1.0 hackathon.',
  description: `Paper and PDF degrees are easy to forge and slow to verify, and sharing a transcript exposes far more personal data than a recruiter needs.

ZKredential combines zero-knowledge proofs with non-transferable Soulbound NFTs (ERC-5192) so a graduate can prove a claim, such as degree completion, without revealing their name, ID or grades. Universities sign and mint credentials on Polygon Amoy; students generate a Groth16 proof client-side in under 3 seconds; verifiers check it against the university's public key hash.`,
  highlights: [
    'Custom Circom circuits with Groth16 proofs generated client-side via SnarkJS',
    'ERC-5192 soulbound credential NFTs on Polygon Amoy',
    'Verification in under 3 seconds with zero personal data disclosed',
    'Top 15 of 100+ projects at the Velora 1.0 hackathon',
  ],
  technologies: ['Circom', 'Groth16', 'Solidity', 'ERC-5192', 'Polygon Amoy', 'SnarkJS', 'React', 'Hardhat', 'IPFS'],
  github: 'https://github.com/atharvabaodhankar/ZKredential',
};
