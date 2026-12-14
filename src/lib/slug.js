// URL slug for a project title, e.g. "Viewlytics — Real-time Analytics" -> "viewlytics-real-time-analytics".
// Shared by the app and the build-time prerenderer so links, routes and the sitemap always agree.
export const getSlug = (title = '') =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
