// Hand-written case studies served at /projects/<slug>.
// Plain data (no JSX) so the build-time prerenderer can read it as well as the React pages.
// Facts come from each project's own README; keep them in step when a project changes.
// Optional fields: github, live, image (a file in /public), code.

export const CASE_STUDIES = {
  'erc4337-kit': {
    title: 'erc4337-kit',
    subtitle: 'ERC-4337 account abstraction for React',
    category: 'Developer Tooling',
    lead: 'Gasless transactions, social login and smart accounts in a React app, from a single install.',
    seoTitle: 'erc4337-kit — Account Abstraction for React | Atharva Baodhankar',
    seoDescription: 'erc4337-kit is an npm package that adds ERC-4337 smart accounts, social login and gasless transactions to React apps with a provider and a few hooks. Built by Atharva Baodhankar.',
    description: `Adding ERC-4337 to a React app normally means wiring together Privy, Permissionless, Pimlico, viem and wagmi, then writing around 200 lines of hooks to handle race conditions, gas estimation and paymaster sponsorship.

erc4337-kit wraps all of that in one provider and a handful of hooks. A user signs in with Google or email, gets a smart account, and sends transactions without holding any ETH.

A command-line tool sets up a ready-to-run project for Vite, Next.js or Create React App, so the first gasless transaction doesn't start with a day of configuration.`,
    highlights: [
      'Smart accounts created from a Google or email login',
      'Sponsored transactions, single or batched, through one hook each',
      'Hooks for balances, contract reads and block explorer links',
      'A setup command for Vite, Next.js and Create React App',
    ],
    technologies: ['React', 'viem', 'wagmi', 'Privy', 'Pimlico', 'Permissionless', 'ERC-4337'],
    github: 'https://github.com/atharvabaodhankar/erc4337-kit',
    live: 'https://www.npmjs.com/package/erc4337-kit',
    code: {
      file: 'main.jsx',
      text: `import { ChainProvider, polygonAmoy } from 'erc4337-kit'
import App from './App.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <ChainProvider
    privyAppId={import.meta.env.VITE_PRIVY_APP_ID}
    chain={polygonAmoy}
    rpcUrl={import.meta.env.VITE_RPC_URL}
  >
    <App />
  </ChainProvider>,
)`,
    },
  },
  'chainvidya': {
    title: 'ChainVidya',
    subtitle: 'Peer-to-peer learning with a record you can check',
    category: 'Web3',
    lead: 'A place for students to share notes and run study sessions, with proof of what each person contributed.',
    seoTitle: 'ChainVidya — Decentralized Peer-to-Peer Learning | Atharva Baodhankar',
    seoDescription: 'ChainVidya is a decentralized peer-to-peer learning platform built on Ethereum and IPFS, with shared study material and proof-of-participation tokens. Built by Atharva Baodhankar.',
    description: `Most of what students learn from each other, in study groups and informal mentoring, leaves no record.

ChainVidya lets students, tutors and researchers share study material on IPFS, organise peer study sessions and issue proof-of-participation tokens.

Contributions, completed sessions and peer reviews are recorded on-chain, so a student can point to the work they did rather than just describe it.`,
    highlights: [
      'Study material stored on IPFS',
      'Proof-of-participation tokens and learning certificates on-chain',
      'Smart contracts for organising study groups',
      'A responsive web app with wallet support',
    ],
    technologies: ['Solidity', 'Next.js', 'IPFS', 'Ethereum', 'Tailwind CSS', 'Hardhat'],
  },
  'zeroleak': {
    title: 'ZeroLeak',
    subtitle: 'Exam papers nobody can open early',
    category: 'Web3',
    lead: 'An exam paper stays unreadable until the minute the exam starts, even to the people running it.',
    seoTitle: 'ZeroLeak — Leak-Proof Exam Paper Distribution | Atharva Baodhankar',
    seoDescription: 'ZeroLeak keeps exam papers unreadable until exam time using AES-256 encryption, Shamir’s Secret Sharing and Ethereum timelocks. Built by Atharva Baodhankar.',
    description: `Exam papers leak because somebody always holds a readable copy. ZeroLeak is built so that nobody does, including the teacher who wrote the paper and the authority who scheduled it.

The paper is encrypted in the teacher's browser with AES-256-GCM. That key is encrypted with a second key, which is split into shares using Shamir's Secret Sharing. The encrypted paper goes to IPFS; the encrypted key and the shares go to a smart contract on Ethereum's Sepolia testnet with an unlock time.

At the scheduled minute the exam centre's browser collects the shares, rebuilds the key and decrypts the paper for printing.`,
    highlights: [
      'Encryption and decryption happen only in the browser',
      'Keys are wiped from memory as soon as a paper is uploaded',
      'The smart contract, not a person, enforces the unlock time',
      'Separate roles for teachers, the authority and exam centres',
    ],
    technologies: ['Solidity', 'Hardhat', 'React', 'Web Crypto API', 'IPFS', 'Shamir’s Secret Sharing'],
    github: 'https://github.com/atharvabaodhankar/ZeroLeak',
    live: 'https://zero-leak.vercel.app',
    image: '/shots/zeroleak.webp',
  },
  'roadsense': {
    title: 'RoadSense',
    subtitle: 'Road quality, mapped by the people driving on it',
    category: 'Web3',
    lead: 'Phones feel every pothole. RoadSense turns that into a map of which roads need repair.',
    seoTitle: 'RoadSense — Crowdsourced Road Quality Mapping | Atharva Baodhankar',
    seoDescription: 'RoadSense maps road conditions from crowdsourced phone sensor data and rewards the drivers who contribute. Built by Atharva Baodhankar.',
    description: `Cities often find out about potholes late, after the damage is done.

RoadSense uses a phone's accelerometer, gyroscope and GPS to judge road quality while someone drives. It groups the rough spots and puts them on a public map.

Drivers who submit validated reports are rewarded with tokens through an Ethereum smart contract.`,
    highlights: [
      'Pothole and bump detection from phone sensors',
      'Live map built with Leaflet and OpenStreetMap',
      'Token rewards, with checks against spam reports',
      'A dashboard for city teams',
    ],
    technologies: ['React Native', 'Leaflet', 'Solidity', 'Node.js', 'Firebase'],
  },
  'plugmail': {
    title: 'PlugMail',
    subtitle: 'An email API that sends from your own Gmail',
    category: 'Developer Tooling',
    lead: 'Connect a Gmail account, make one API call, and your app can send email.',
    seoTitle: 'PlugMail — Email API for Developers | Atharva Baodhankar',
    seoDescription: 'PlugMail is an email platform for developers: send transactional email from your own Gmail through a simple REST API, with templates and analytics. Built by Atharva Baodhankar.',
    description: `Small projects need to send a welcome email or a one-time code long before they need a full email provider. PlugMail gets them there with a Gmail account and a REST API.

You connect Gmail with an app password, generate an API key and call one endpoint with a template name and its variables. PlugMail fills in the template, sends the message and logs the result.

It's aimed at students, indie developers and early startups who would rather not think about SMTP.`,
    highlights: [
      'One endpoint for sending, usable from any language',
      'Reusable templates with variables and a live preview',
      'API keys you can create, track and revoke',
      'A dashboard of what was sent and what failed',
    ],
    technologies: ['React', 'Node.js', 'Express', 'Firebase', 'Nodemailer', 'Tailwind CSS'],
    github: 'https://github.com/atharvabaodhankar/PlugMail',
    live: 'https://plugmail.me',
    image: '/shots/plugmail.webp',
  },
};

export const ZKREDENTIAL = {
  title: 'ZKredential',
  subtitle: 'Academic credentials checked with zero-knowledge proofs',
  category: 'Web3',
  lead: 'Prove your grades clear the bar without showing anyone your grades.',
  seoTitle: 'ZKredential — Zero-Knowledge Academic Credentials | Atharva Baodhankar',
  seoDescription: 'ZKredential verifies academic credentials with zero-knowledge proofs (Circom, Groth16) and ERC-5192 soulbound NFTs on Polygon. Top 15 at the Velora 1.0 hackathon.',
  description: `Paper and PDF degrees are easy to forge and slow to check. Sharing a transcript has the opposite problem: it reveals far more than an employer asked for.

With ZKredential, an institution registers a hash of the certificate on Polygon's Amoy testnet as a soulbound NFT, one that can't be transferred or sold. The student then generates a proof that they hold the matching certificate and that their CGPA is at or above a given threshold.

The verifier learns only that the claim is true. The exact CGPA, student ID, degree code and graduation year stay with the student.`,
  highlights: [
    'Top 15 of more than 100 projects at the Velora 1.0 hackathon',
    'Proofs generated in about 2 to 5 seconds, with a 904-constraint circuit',
    '1,000 test verifications of a credential on Amoy, all successful, at 256 ms on average',
    'QR codes for checking a credential from a phone',
  ],
  technologies: ['Circom', 'Groth16', 'snarkjs', 'Solidity', 'ERC-5192', 'Polygon Amoy', 'Next.js', 'Hardhat'],
  github: 'https://github.com/atharvabaodhankar/ZKredential',
  code: {
    file: 'credential_verifier.circom',
    text: `template CredentialVerifier() {
    signal input studentId;
    signal input institutionId;
    signal input degreeCode;
    signal input graduationYear;
    signal input cgpaScaled;

    signal input certificateHash;
    signal input minimumCgpa;

    component hash = Poseidon(5);
    hash.inputs[0] <== studentId;
    hash.inputs[1] <== institutionId;
    hash.inputs[2] <== degreeCode;
    hash.inputs[3] <== graduationYear;
    hash.inputs[4] <== cgpaScaled;

    hash.out === certificateHash;

    component cgpaCheck = GreaterEqThan(64);
    cgpaCheck.in[0] <== cgpaScaled;
    cgpaCheck.in[1] <== minimumCgpa;

    cgpaCheck.out === 1;
}`,
  },
};
