// Areas of Craft, bottom layer first. These skills show until the layer is edited in the admin panel,
// where skills are matched to a layer by its name.

export const LAYERS = [
  {
    code: 'INFRA',
    name: 'Cloud & Infrastructure',
    line: 'AWS-certified foundations: compute, storage, networking and the pipelines that ship to them.',
    skills: ['AWS', 'Docker', 'Linux', 'GitHub Actions', 'DigitalOcean', 'Managed Databases', 'Object Storage'],
  },
  {
    code: 'SYSTEMS',
    name: 'Distributed Systems',
    line: 'Services that stay fast under load: real-time transport, event flows and data stores built to scale out.',
    skills: ['Node.js', 'Express.js', 'Redis', 'ScyllaDB', 'WebSockets', 'WebRTC', 'Event-driven Systems'],
  },
  {
    code: 'PROTOCOL',
    name: 'Blockchain Protocols',
    line: 'Smart contracts and on-chain logic designed for security, clarity and long-lived protocol design.',
    skills: ['Solidity', 'Ethereum', 'Polygon', 'Smart Contracts', 'Hardhat', 'Ethers.js', 'IPFS'],
  },
  {
    code: 'ACCOUNTS',
    name: 'Account Abstraction',
    line: 'Wallets that feel like apps: ERC-4337 smart accounts, gas sponsorship and UserOperation tooling.',
    skills: ['ERC-4337', 'Smart Wallets', 'Bundlers', 'Paymasters', 'UserOperations', 'Viem'],
  },
  {
    code: 'PRIVACY',
    name: 'Zero-Knowledge & Cryptography',
    line: 'Prove the claim, keep the data: ZK circuits, soulbound credentials and client-side encryption.',
    skills: ['Circom', 'Groth16', 'SnarkJS', 'Poseidon', 'ERC-5192', 'Web Crypto API', 'AES-256-GCM'],
  },
  {
    code: 'APP',
    name: 'Apps & Interfaces',
    line: 'The layer people touch: dApps and full-stack products with motion, AI and wallets built in.',
    skills: ['TypeScript', 'React', 'Next.js', 'REST APIs', 'GSAP', 'OpenAI API', 'RAG'],
  },
];
