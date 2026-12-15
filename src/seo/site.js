// Single source of truth for SEO: site identity, default metadata and JSON-LD builders.
// Plain JS with no imports, so the React app and the build-time prerenderer (scripts/seo-plugin.js) share it.

export const SITE_URL = 'https://www.atharvabaodhankar.me';
export const SITE_NAME = 'Atharva Baodhankar';
export const LOCALE = 'en_IN';
export const TWITTER_HANDLE = '@atharvabaodhankar';
export const THEME_COLOR = '#0A0A0B';

export const DEFAULT_TITLE = 'Atharva Baodhankar — Blockchain, Web3 & Cloud Engineer';
export const DEFAULT_DESCRIPTION =
  'Atharva Baodhankar is a blockchain, Web3 and AWS-certified cloud engineer from India building zero-knowledge credentials, ERC-4337 account abstraction and decentralized apps like ZKredential, erc4337-kit and Socio3.';

export const DEFAULT_IMAGE = {
  url: `${SITE_URL}/og-image.png`,
  width: 1200,
  height: 630,
  type: 'image/png',
  alt: 'Atharva Baodhankar — Blockchain, Web3 & Cloud Engineer',
};

export const PERSON = {
  name: 'Atharva Baodhankar',
  jobTitle: 'Blockchain, Web3 & Cloud Engineer',
  email: 'baodhankaratharva@gmail.com',
  locality: 'Solapur',
  region: 'Maharashtra',
  country: 'IN',
  sameAs: [
    'https://github.com/atharvabaodhankar',
    'https://www.linkedin.com/in/atharva-baodhankar',
  ],
  knowsAbout: [
    'Blockchain',
    'Web3',
    'Cloud Computing',
    'Amazon Web Services (AWS)',
    'Smart Contracts',
    'Solidity',
    'Zero-Knowledge Proofs',
    'ERC-4337 Account Abstraction',
    'Distributed Systems',
    'System Design',
    'Full Stack Development',
  ],
  education: [
    {
      name: 'MIT Academy of Engineering',
      locality: 'Alandi, Pune',
      credential: 'B.Tech, Computer Engineering (2025–2028)',
    },
    {
      name: 'Solapur Education Society’s Polytechnic',
      locality: 'Solapur',
      credential: 'Diploma in Computer Technology (2022–2025)',
    },
  ],
  certifications: [
    {
      name: 'AWS Certified Cloud Practitioner (CLF-C02)',
      url: 'https://www.credly.com/badges/75af1cbd-0f22-451c-9c2b-ba7c12f70a11',
      dateCreated: '2026-09',
    },
    {
      name: 'AWS Certified AI Practitioner (AIF-C01)',
      url: 'https://www.credly.com/badges/653ef4ab-08b4-4989-bc11-86636a61288a',
      dateCreated: '2026-08',
    },
  ],
};

export const absoluteUrl = (path = '/') =>
  /^https?:\/\//.test(path) ? path : `${SITE_URL}${path.startsWith('/') ? '' : '/'}${path}`;

// Trim to a search-snippet friendly length without cutting a word in half.
export const clampDescription = (text = '', max = 160) => {
  const clean = String(text).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.\s—-]+$/, '')}…`;
};

/* ------------------------------------------------------------------ */
/* JSON-LD                                                             */
/* ------------------------------------------------------------------ */

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;

export const personSchema = () => ({
  '@type': 'Person',
  '@id': PERSON_ID,
  name: PERSON.name,
  url: `${SITE_URL}/`,
  image: DEFAULT_IMAGE.url,
  email: `mailto:${PERSON.email}`,
  jobTitle: PERSON.jobTitle,
  description: DEFAULT_DESCRIPTION,
  sameAs: PERSON.sameAs,
  knowsAbout: PERSON.knowsAbout,
  address: {
    '@type': 'PostalAddress',
    addressLocality: PERSON.locality,
    addressRegion: PERSON.region,
    addressCountry: PERSON.country,
  },
  alumniOf: PERSON.education.map((school) => ({
    '@type': 'CollegeOrUniversity',
    name: school.name,
    address: school.locality,
  })),
  hasCredential: PERSON.certifications.map((cert) => ({
    '@type': 'EducationalOccupationalCredential',
    name: cert.name,
    credentialCategory: 'certification',
    url: cert.url,
    dateCreated: cert.dateCreated,
    recognizedBy: { '@type': 'Organization', name: 'Amazon Web Services', url: 'https://aws.amazon.com' },
  })),
});

export const websiteSchema = () => ({
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  url: `${SITE_URL}/`,
  name: SITE_NAME,
  inLanguage: 'en',
  publisher: { '@id': PERSON_ID },
});

export const breadcrumbSchema = (crumbs) => ({
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map((crumb, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: crumb.name,
    item: absoluteUrl(crumb.path),
  })),
});

export const homeJsonLd = () => ({
  '@context': 'https://schema.org',
  '@graph': [
    personSchema(),
    websiteSchema(),
    {
      '@type': 'ProfilePage',
      '@id': `${SITE_URL}/#profilepage`,
      url: `${SITE_URL}/`,
      name: DEFAULT_TITLE,
      description: DEFAULT_DESCRIPTION,
      isPartOf: { '@id': WEBSITE_ID },
      mainEntity: { '@id': PERSON_ID },
      inLanguage: 'en',
    },
  ],
});

export const archiveJsonLd = (projects = []) => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'CollectionPage',
      '@id': `${SITE_URL}/projects#page`,
      url: `${SITE_URL}/projects`,
      name: 'Projects — Atharva Baodhankar',
      isPartOf: { '@id': WEBSITE_ID },
      author: { '@id': PERSON_ID },
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: projects.map((p, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: p.title,
          url: absoluteUrl(`/projects/${p.slug}`),
        })),
      },
    },
    breadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Projects', path: '/projects' },
    ]),
  ],
});

/**
 * @param {{ slug: string, title: string, description: string, image?: string,
 *   technologies?: string[], github?: string, live?: string, category?: string,
 *   dateCreated?: string, dateModified?: string }} project
 */
export const projectJsonLd = (project) => {
  const url = absoluteUrl(`/projects/${project.slug}`);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': project.github ? 'SoftwareSourceCode' : 'CreativeWork',
        '@id': `${url}#project`,
        name: project.title,
        description: project.description,
        url,
        ...(project.image && { image: absoluteUrl(project.image) }),
        ...(project.github && { codeRepository: project.github }),
        ...(project.live && { sameAs: [project.live] }),
        ...(project.category && { genre: project.category }),
        ...(project.technologies?.length && { keywords: project.technologies.join(', ') }),
        ...(project.dateCreated && { dateCreated: project.dateCreated }),
        ...(project.dateModified && { dateModified: project.dateModified }),
        author: { '@id': PERSON_ID, '@type': 'Person', name: PERSON.name, url: `${SITE_URL}/` },
        isPartOf: { '@id': WEBSITE_ID },
        inLanguage: 'en',
      },
      breadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Projects', path: '/projects' },
        { name: project.title, path: `/projects/${project.slug}` },
      ]),
    ],
  };
};

/* ------------------------------------------------------------------ */
/* Page metadata shared by the React pages and the prerenderer         */
/* ------------------------------------------------------------------ */

const withSite = (title) => `${title} | ${SITE_NAME}`;

// Supabase `projects` row -> SEO fields. `slug` must come from getSlug(row.title).
export const dbProjectSeo = (row, slug) => {
  const subtitle = (row.subtitle || '').trim();
  const name = row.title.trim();
  const long = subtitle ? `${name} — ${subtitle}` : name;
  const pageTitle =
    withSite(long).length <= 70 ? withSite(long)
    : long.length <= 70 ? long
    : withSite(name).length <= 70 ? withSite(name)
    : name;
  const link = row.link || '';
  const isRepo = /github\.com/i.test(link);
  return {
    slug,
    title: name,
    pageTitle,
    // The subtitle is already in the title, so lead with the real description.
    description: clampDescription(row.description || subtitle || `${name}, a project by ${SITE_NAME}.`),
    image: row.image_url || undefined,
    technologies: Array.isArray(row.technologies) ? row.technologies : [],
    category: row.category || undefined,
    github: isRepo ? link : undefined,
    live: isRepo ? undefined : link || undefined,
    dateCreated: row.created_at || undefined,
    dateModified: row.updated_at || row.created_at || undefined,
  };
};

// Hand-written case study (src/data/caseStudies.js) -> SEO fields.
export const caseStudySeo = (study, slug) => ({
  slug,
  title: study.title,
  pageTitle: study.seoTitle,
  description: clampDescription(study.seoDescription),
  image: study.image,
  technologies: study.technologies,
  category: study.category,
  github: study.github,
  live: study.live,
});

export const ARCHIVE_SEO = {
  pageTitle: `Projects — Blockchain, Web3 & Cloud Work | ${SITE_NAME}`,
  description:
    'Every project by Atharva Baodhankar: Web3 and blockchain apps, zero-knowledge systems, developer tooling, real-time analytics and full-stack products, with case studies and source code.',
};
