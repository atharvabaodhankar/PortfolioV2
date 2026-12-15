// Hand-written case studies served at /projects/<slug>.
// Plain data (no JSX) so the build-time prerenderer can read it as well as the React pages.
// Facts come from each project's own README; keep them in step when a project changes.
// Optional fields: github, live, image (a file in /public), code.

export const CASE_STUDIES = {
  'polystudi': {
    title: 'PolyStudi',
    subtitle: 'Study material for polytechnic students',
    category: 'Web',
    lead: 'Notes, solved papers and syllabuses for polytechnic students, shared by the students themselves.',
    seoTitle: 'PolyStudi — Study Material for Polytechnic Students | Atharva Baodhankar',
    seoDescription: 'PolyStudi is a student-run platform where polytechnic students find and share notes, solved papers, assignments and syllabuses, with an AI assistant. Built by Atharva Baodhankar.',
    description: `PolyStudi gives every polytechnic class its own page, with its notes, assignments, solved papers and syllabus in one place.

Students add to it themselves. An upload goes to Google Drive and waits in a queue until that department’s admin approves it. The contributor gets an email either way, sent through PlugMail, another of my projects.

PolyBot, the built-in assistant, works out which subject you mean even when you spell it loosely, then hands you the file or takes you to the right page.`,
    highlights: [
      'Pages for each class in Computer Technology and Electronics & Communication',
      'Every upload is reviewed before anyone else sees it',
      'Separate roles for students, department admins and super admins',
      'A skills hub and a contributor leaderboard beyond the syllabus',
    ],
    technologies: ['React', 'Node.js', 'Express', 'Supabase', 'PostgreSQL', 'Google Drive API', 'Groq'],
    github: 'https://github.com/atharvabaodhankar/polystudiv3',
    live: 'https://www.polystudi.com',
    image: '/shots/polystudi.webp',
  },
  'socio3': {
    title: 'Socio3',
    subtitle: 'A social network on Polygon and IPFS',
    category: 'Web3',
    lead: 'A social network where your posts belong to you, and posting never costs you gas.',
    seoTitle: 'Socio3 — Decentralized Social Network | Atharva Baodhankar',
    seoDescription: 'Socio3 is a decentralized social network on Polygon Amoy and IPFS with Google login, gasless posts through ERC-4337 smart accounts and on-chain moderation. Built by Atharva Baodhankar.',
    description: `Most Web3 social apps ask you to install a wallet and pay a fee before you can like a post. Socio3 feels like an ordinary social app: sign in with Google or email and start posting.

Behind that login is an ERC-4337 smart account. Posts, likes and follows go on-chain on Polygon’s Amoy testnet, with the gas paid for you. Images live on IPFS, and The Graph indexes everything so the feed loads quickly.

Reports and moderation happen on-chain too, so anyone can check why a post was removed. Tips go straight to the creator, with no platform fee.`,
    highlights: [
      'Sign in with Google, email or an existing wallet',
      'Three separate contracts for posts, social actions and profiles',
      'Live comments and notifications through Firebase',
      'Caption and hashtag suggestions for creators',
    ],
    technologies: ['React', 'Solidity', 'Polygon Amoy', 'ERC-4337', 'Privy', 'Pimlico', 'The Graph', 'IPFS', 'Firebase', 'Redis'],
    live: 'https://www.socio3.app',
    image: '/shots/socio3.webp',
  },
  'rovel': {
    title: 'Rovel',
    subtitle: 'Push-to-deploy hosting on your own server',
    category: 'Cloud',
    lead: 'Your own small Vercel: push to GitHub and the app is built, deployed and served over HTTPS from one server.',
    seoTitle: 'Rovel — Self-Hosted Deployment Platform | Atharva Baodhankar',
    seoDescription: 'Rovel is a self-hosted platform that builds and deploys Next.js, React, Express and static sites from a git push, using Docker, Nginx and BullMQ on a single VPS. Built by Atharva Baodhankar.',
    description: `Rovel turns a single VPS into a deployment platform. Connect a GitHub repository and every push rebuilds and redeploys it.

It works out the framework, writes the Dockerfile, builds the container and gives the app its own subdomain with HTTPS. When a new version is ready, Nginx switches over to it before the old container stops, so visitors don’t see any downtime.

Builds run in a queue, away from the dashboard, so a heavy one never freezes the interface. Each app is held to 512 MB of memory and half a CPU, so one bad deploy can’t take the server down with it.`,
    highlights: [
      'Detects Next.js, React with Vite, Express and plain HTML sites',
      'Deploys a subfolder, so monorepos work too',
      'Environment variables encrypted with AES-256-GCM',
      'An admin panel with live server stats and container controls',
    ],
    technologies: ['Next.js', 'TypeScript', 'Docker', 'Nginx', 'Redis', 'BullMQ', 'PostgreSQL', 'Prisma'],
    github: 'https://github.com/atharvabaodhankar/Rovel',
    image: '/shots/rovel.webp',
  },
  'atharva-os': {
    title: 'AtharvaOS',
    subtitle: 'A productivity assistant inside Telegram',
    category: 'AI',
    lead: 'The assistant I run my day with: tasks, reminders, notes and spending, all in one Telegram chat.',
    seoTitle: 'AtharvaOS — AI Productivity Bot for Telegram | Atharva Baodhankar',
    seoDescription: 'AtharvaOS is an AI productivity assistant in Telegram with memory, voice notes, reminders and expense tracking over MCP, running on Google Cloud Run. Built by Atharva Baodhankar.',
    description: `AtharvaOS is a Telegram bot that keeps track of things so I don’t have to. I can send it a task, a link, a reminder or a photo of handwritten notes, and ask about any of it later.

It remembers through vector search: each note, goal and bookmark is stored as an embedding, so answers come from what I actually told it.

It also connects to SpendWise, my money tracker, over the Model Context Protocol. Recording an expense always runs the real tool and returns a receipt written by code, so the model can’t invent a balance.`,
    highlights: [
      'Reminders that arrive to the minute, once or on repeat',
      'A plan at 8 in the morning and a check-in at 10 at night',
      'Voice replies that handle English and Hinglish',
      'In group chats, private tasks and reminders stay out of the conversation',
    ],
    technologies: ['Node.js', 'Google Cloud Run', 'Vertex AI', 'MongoDB Atlas', 'MCP', 'Telegram Bot API'],
    github: 'https://github.com/atharvabaodhankar/Atharva-Productivity-BOT',
    live: 'https://t.me/Atharva_Produtivity_Bot',
    image: '/shots/atharva-os.webp',
  },
  'roadtochain': {
    title: 'RoadToChain',
    subtitle: 'A free, hands-on Web3 course',
    category: 'Web3',
    lead: 'The Web3 course I wish I’d had: eight tracks where you learn by breaking things.',
    seoTitle: 'RoadToChain — Learn Web3 Engineering | Atharva Baodhankar',
    seoDescription: 'RoadToChain is an interactive Web3 engineering course with eight tracks, from blockchain foundations to zero-knowledge proofs and security audits. Built by Atharva Baodhankar.',
    description: `When I started with blockchain I had to piece it together from dozens of sources. RoadToChain puts it in one place, in order, from what an RPC node does to writing zero-knowledge circuits.

The lessons draw on projects I've shipped, including Socio3 and ZeroLeak. You decode real calldata, pack storage slots and take apart famous hacks to see what went wrong.

An assistant sits alongside the lessons. It can explain a concept, quiz you on it or review your Solidity.`,
    highlights: [
      'Eight tracks, from foundations to system audits',
      'Interactive labs for calldata, storage, signatures and ZK constraints',
      'Progress, bookmarks, notes and completion certificates',
      'Open to contributions on GitHub',
    ],
    technologies: ['Next.js', 'TypeScript', 'MDX', 'Three.js', 'Tailwind CSS', 'Redis', 'Firebase'],
    github: 'https://github.com/atharvabaodhankar/RoadToChain',
    live: 'https://roadtochain.tech',
    image: '/shots/roadtochain.webp',
  },
  'progressly': {
    title: 'Progressly',
    subtitle: 'Site reports matched to the project schedule',
    category: 'Cloud',
    lead: 'Reads messy daily site reports and links each one to the right task in a construction schedule.',
    seoTitle: 'Progressly — AI Schedule Linking for Construction | Atharva Baodhankar',
    seoDescription: 'Progressly reads daily construction site reports with Amazon Bedrock and matches them to project schedule activities, on an event-driven AWS pipeline. Built by Atharva Baodhankar.',
    description: `On a large construction project, engineers write daily reports in plain language while the plan lives in scheduling software. Somebody has to match “welded joints on line 24” to the right activity code by hand.

Progressly does that matching. It pulls the events out of a report, finds the closest activities with vector search and scores each match using fixed rules. Uncertain ones go to a person for review, and every change is logged.

I built it for a Smart India Hackathon problem statement from Oil India Limited. It runs on AWS: a report lands in S3, waits in a queue and is processed by a separate worker, so a rush of uploads at the end of a shift doesn’t slow the app.`,
    highlights: [
      'Takes text, PDF, spreadsheet and image reports',
      'Answers questions about past delays and cites the records it used',
      'A timeline, a review queue and a full audit log',
      'All infrastructure defined in Terraform',
    ],
    technologies: ['Next.js', 'TypeScript', 'Amazon Bedrock', 'ECS Fargate', 'Lambda', 'SQS', 'PostgreSQL', 'pgvector', 'Terraform'],
    github: 'https://github.com/atharvabaodhankar/Progressly',
    live: 'https://progressly-frontend-amber.vercel.app',
    image: '/shots/progressly.webp',
  },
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
