import { Helmet } from 'react-helmet-async';
import {
  SITE_URL,
  SITE_NAME,
  LOCALE,
  TWITTER_HANDLE,
  DEFAULT_TITLE,
  DEFAULT_DESCRIPTION,
  DEFAULT_IMAGE,
  absoluteUrl,
  clampDescription,
} from '../seo/site';

export { SITE_URL };

/**
 * Per-page head tags. The build (scripts/seo-plugin.js) writes the same tags into each
 * prerendered HTML file for crawlers that do not run JavaScript; Helmet takes them over on load.
 */
export default function SEO({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  url = `${SITE_URL}/`,
  image,
  imageAlt,
  type = 'website',
  noindex = false,
  jsonLd,
  publishedTime,
  modifiedTime,
}) {
  const desc = clampDescription(description);
  const canonical = absoluteUrl(url);
  const img = image
    ? { url: absoluteUrl(image), alt: imageAlt || title }
    : DEFAULT_IMAGE;

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={desc} />
      {!noindex && <link rel="canonical" href={canonical} />}
      <meta
        name="robots"
        content={noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1'}
      />

      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content={LOCALE} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={img.url} />
      <meta property="og:image:alt" content={img.alt} />
      {img.width && <meta property="og:image:width" content={String(img.width)} />}
      {img.height && <meta property="og:image:height" content={String(img.height)} />}
      {img.type && <meta property="og:image:type" content={img.type} />}
      {type === 'article' && <meta property="article:author" content={SITE_URL} />}
      {publishedTime && <meta property="article:published_time" content={publishedTime} />}
      {modifiedTime && <meta property="article:modified_time" content={modifiedTime} />}

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:creator" content={TWITTER_HANDLE} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={desc} />
      <meta name="twitter:image" content={img.url} />
      <meta name="twitter:image:alt" content={img.alt} />

      {jsonLd && <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>}
    </Helmet>
  );
}
